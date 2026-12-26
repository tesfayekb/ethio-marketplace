import { z } from "zod";

import { siteHref } from "@/lib/safe-href";
import { uuid } from "@/lib/schemas/primitives";
import { noticeDoors } from "@/server/jobs/notice-send";
import type { Admin } from "@/server/jobs/job-core";
import { log } from "@/server/log";
import { missingCaseReplyWord, renderCaseReply } from "@/server/mail/case-reply";
import { wordsReader } from "@/server/mail/mail-words";
import { renderMail } from "@/server/mail/render";
import { fromLine, mailConfigured, sendMail } from "@/server/mail/resend";

/**
 * Cursor stage 3 x2 (contract 5, DEC-463) — THE TWO MAILS OF A SIGNED-OUT PERSON'S CASE, sent by
 * the one mail sender: the fixed confirmation (our words and a one-time link; never the person's
 * own text), and each staff reply to the confirmed address. The sender is the email channel's mail
 * stream, the footer the legal settings' (the notice send's own reader). A mail with no sender, no
 * operator name, no word or no provider key is not sent and answers false; nothing here logs or
 * answers an address.
 */
export const CONFIRM_ROUTE = "/api/public/contact/confirm";
/** The page the mail's link opens (contract 12): it confirms by POST to CONFIRM_ROUTE. */
export const CONFIRM_PAGE = "/contact/confirm";
export const REPLY_BATCH = 10;
const CHANNEL = "email";

type Sender = { name: string; from: string; replyTo: string | null };
type Frame = { sender: Sender; footer: { operator: string; address: string } };

const ChannelRow = z.object({ stream: z.string().nullable() });
const StreamRow = z.object({
  from_name: z.string().nullable(),
  from_address: z.string().nullable(),
  reply_to: z.string().nullable(),
});

/** The email channel's sender and the footer, or null when a mail cannot be framed. */
async function mailFrame(admin: Admin): Promise<Frame | null> {
  const channel = await admin.from("notice_channels").select("stream").eq("channel", CHANNEL);
  if (channel.error) throw new Error(`notice_channels: ${channel.error.message}`);
  const stream = z.array(ChannelRow).parse(channel.data)[0]?.stream ?? null;
  if (stream === null) return null;
  const found = await admin
    .from("mail_streams")
    .select("from_name, from_address, reply_to")
    .eq("stream", stream);
  if (found.error) throw new Error(`mail_streams: ${found.error.message}`);
  const row = z.array(StreamRow).parse(found.data)[0];
  if (row === undefined || row.from_address === null) return null;
  const footer = await noticeDoors(admin).footer();
  if (footer.operator.trim() === "") return null;
  return {
    sender: {
      name: row.from_name ?? "",
      from: fromLine(row.from_name, row.from_address),
      replyTo: row.reply_to,
    },
    footer,
  };
}

/** Sends the one confirmation mail of a signed-out case: true only when the provider took it. */
export async function sendConfirmation(
  admin: Admin,
  mail: {
    caseId: string;
    email: string;
    language: string;
    origin: string;
    token: string;
    tokenHash: string;
  },
): Promise<boolean> {
  if (!mailConfigured()) return false;
  const frame = await mailFrame(admin);
  const open = siteHref(mail.origin, `${CONFIRM_PAGE}?token=${mail.token}`);
  if (frame === null || open === null) return false;
  const words = await wordsReader(admin).language(mail.language);
  const rendered = renderMail({
    event: "case.confirm",
    audience: "member",
    facts: {},
    language: words.code,
    dir: words.dir,
    mayMute: false,
    links: { open, off: null, oneClick: null },
    sender: { name: frame.sender.name },
    footer: frame.footer,
    words: words.words,
  });
  if ("missing" in rendered) return false;
  const outcome = await sendMail({
    to: mail.email,
    from: frame.sender.from,
    replyTo: frame.sender.replyTo,
    subject: rendered.subject,
    text: rendered.text,
    html: rendered.html,
    headers: rendered.headers,
    idempotencyKey: `case-confirm:${mail.caseId}:${mail.tokenHash.slice(0, 16)}`,
  });
  return outcome.kind === "sent";
}

const ReplyRow = z.object({
  letter: uuid,
  email: z.string().min(3),
  body: z.string(),
  language: z.string().nullable(),
});

export type ReplyCounts = { sent: number; unsent: number };

/** The staff replies that wait for a confirmed address, sent and recorded one by one. */
export async function caseReplyMailWork(admin: Admin): Promise<ReplyCounts> {
  const counts: ReplyCounts = { sent: 0, unsent: 0 };
  if (!mailConfigured()) return counts;
  // A claim counts as a try and the third ends a reply: with no sender or no words, claim nothing.
  const frame = await mailFrame(admin);
  const reader = wordsReader(admin);
  if (frame === null || missingCaseReplyWord((await reader.base()).words) !== null) {
    log.warn("[case-mail] no sender or no words: the staff replies wait");
    return counts;
  }
  const { data, error } = await admin.rpc("case_mail_claim", { p_limit: REPLY_BATCH });
  if (error) throw new Error(`case_mail_claim: ${error.message}`);
  const rows = z.array(ReplyRow).safeParse(data);
  if (!rows.success) throw new Error("case_mail_claim: answer out of shape");

  for (const row of rows.data) {
    let sent = false;
    const words = row.language === null ? await reader.base() : await reader.language(row.language);
    const rendered = renderCaseReply({
      language: words.code,
      dir: words.dir,
      letter: row.body,
      sender: { name: frame.sender.name },
      footer: frame.footer,
      words: words.words,
    });
    if (!("missing" in rendered)) {
      const outcome = await sendMail({
        to: row.email,
        from: frame.sender.from,
        replyTo: frame.sender.replyTo,
        subject: rendered.subject,
        text: rendered.text,
        html: rendered.html,
        headers: rendered.headers,
        idempotencyKey: `case-reply:${row.letter}`,
      });
      sent = outcome.kind === "sent";
    }
    const recorded = await admin.rpc("case_mail_record", { p_letter: row.letter, p_sent: sent });
    if (recorded.error) throw new Error(`case_mail_record: ${recorded.error.message}`);
    if (sent) counts.sent += 1;
    else counts.unsent += 1;
  }
  return counts;
}
