import { Link } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { Field } from "@/components/forms/field";
import { FieldSelect } from "@/components/forms/field-select";
import { useOpenMarkets } from "@/components/shell/location-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AudienceChoice, type AudienceOption } from "@/features/messages/audience-choice";
import {
  MessageComposer,
  type ComposerFailure,
  type ComposerLimit,
} from "@/features/messages/message-composer";
import { newClientId } from "@/features/messages/messages-service";
import { SendStep } from "@/features/messages/send-step";
import { useIsMobile } from "@/hooks/use-mobile";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import type { ContactAbout } from "@/lib/contact-search";
import { formatNumber } from "@/lib/format";
import { hasForeignLink } from "@/lib/links";
import type { Refusal } from "@/lib/refusal";

import { clearDraft, draftOf, draftOwner, keepDraft } from "./contact-draft";
import { contactRefusal } from "./contact-refusals";
import {
  CONTACT_LIMITS,
  openCase,
  sendContact,
  type Confirmation,
  type MemberKind,
} from "./contact-service";

const STEP_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

/** A subject holds no control character; a text may hold lines (the door's own measure). */
const CONTROL = /\p{Cc}/u;
/** The shape of an address a person can be answered at; the route decides the rest. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TEXT_LIMIT: ComposerLimit = { max: CONTACT_LIMITS.text, sentence: "contact.refused.text" };

/** What became of the letter: a signed-in person's request, or a visitor's with its mail's fate. */
type Sent =
  | Readonly<{ road: "member" }>
  | Readonly<{ road: "visitor"; confirmation: Confirmation; email: string }>;

/** One try: the letter as it was sent and its client id, kept while the same letter is tried again. */
type Attempt = Readonly<{ client: string; letter: string }>;

/** The kinds a topic may open; a kind the screen does not know opens a question or a problem. */
const KINDS: readonly MemberKind[] = ["help", "privacy", "place"];
const kindOf = (kind: string): MemberKind => KINDS.find((one) => one === kind) ?? "help";

/** The topic the form was opened from: its key, its name as the page read it, and its kind. */
export type FormTopic = Readonly<{ key: string; name: string; kind: string }>;

/**
 * lovable-lx2 part 2b; lovable-lx8 — "CONTACT US", the one form, on its own page (/help/contact,
 * contact-step-page.tsx), in the one box
 * (message-composer.tsx) with its other answers above it.
 *
 * Signed in: what it is about (a question or a problem, chosen at first; my personal data; a place
 * is missing, with a country from the site's markets and the place's name), the subject and the
 * message, sent through `case_open`; the answer comes in My requests. A signed-in person never
 * types an address.
 *
 * Signed out: the subject, the message and the address we answer to, sent to the contact route in
 * the page's language. `sent`: a link went to the address. `notSent`: the message is kept and the
 * link did not leave; Try again sends the same letter under the same client id.
 *
 * ONE CLIENT ID lives from the first try until the request is taken: a letter sent again
 * unchanged keeps it, so a retry or a double tap never opens a second request; a changed letter is
 * another one. Each box says its own refusal before any call; a refused send keeps every word, with
 * its sentence and one next step (the dial says when to try again). The typed address goes to the
 * route alone.
 *
 * lovable-lx6 (item 1) — THE TOPIC AND THE LAST ANSWER OPENED travel with the request (`topic`,
 * `question`), and the topic is said above the boxes with Change, which opens the topics while
 * every typed word stays: the words wait in the page's memory (contact-draft.ts), by the person
 * who typed them, and the form starts from them; they are emptied when the request is taken. The
 * subject starts from the question the request is about, or from the words the address carries
 * (`subject`), when nothing was typed; `asked` shows that question under the topic (lovable-lx9). Under the
 * subject box stands what the page gives for the words typed so far (`suggestions`). For a signed-in person the topic says what the request is about (its
 * kind), so the choice is not asked; with no topic it is asked as before. A visitor's form keeps
 * its one kind and asks neither the kind nor a place (ruling 1, point 3).
 */
export function ContactForm({
  viewer,
  about,
  topic = null,
  question = null,
  asked,
  onChangeTopic,
  owner = null,
  subject: firstSubject = "",
  suggestions,
}: {
  viewer: "signedIn" | "signedOut";
  /** What the address asks about; a question or a problem when it names none. */
  about?: ContactAbout | undefined;
  /** The open Help topic, or null when the person chose none. */
  topic?: FormTopic | null;
  /** The answer the request is about: the one named above, or the last opened in that topic. */
  question?: string | null;
  /** The question the request is about, as the page draws it under the topic. */
  asked?: ReactNode;
  /** Opens the topics; the typed words wait in the page's memory. */
  onChangeTopic?: () => void;
  /** Whose words these are: the signed-in person's id, or null for a visitor. */
  owner?: string | null;
  /** The subject the page starts with; a typed one comes first. */
  subject?: string;
  /** What stands under the subject box, for the subject's and the message's words together. */
  suggestions?: (typed: string) => ReactNode;
}) {
  const { t, tv, language, entities } = useI18n();
  const id = useId();
  const phone = useIsMobile();
  const member = viewer === "signedIn";
  const markets = useOpenMarkets();
  const [chosenKind, setKind] = useState<MemberKind>(about ?? "help");
  // With a topic, what the address or an answer's button asks about leads, then the topic's own
  // kind, and the choice is not asked; with none the choice is asked, starting on the address's.
  const kind: MemberKind = topic === null ? chosenKind : (about ?? kindOf(topic.kind));
  const asksKind = member && topic === null;
  // The words the same person typed before they looked at Help again; a key press keeps each.
  const [subject, setSubjectState] = useState(() => draftOf(owner).subject || firstSubject);
  const [words, setWordsState] = useState(() => draftOf(owner).text);
  const [email, setEmailState] = useState(() => draftOf(owner).email);
  const [country, setCountry] = useState<string[]>([]);
  const [place, setPlaceState] = useState(() => draftOf(owner).place);
  const setSubject = (value: string) => {
    setSubjectState(value);
    keepDraft(owner, { subject: value });
  };
  const setWords = (value: string) => {
    setWordsState(value);
    keepDraft(owner, { text: value });
  };
  const setEmail = (value: string) => {
    setEmailState(value);
    keepDraft(owner, { email: value });
  };
  const setPlace = (value: string) => {
    setPlaceState(value);
    keepDraft(owner, { place: value });
  };
  // Words typed by anyone else are emptied once this person is the reader.
  useEffect(() => draftOwner(owner), [owner]);
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const [sent, setSent] = useState<Sent | null>(null);
  const busy = useRef(false);
  const attempt = useRef<Attempt | null>(null);

  const cleanSubject = subject.trim();
  const cleanPlace = place.trim();
  const cleanEmail = email.trim();
  const badSubject =
    cleanSubject === "" ||
    [...cleanSubject].length > CONTACT_LIMITS.subject ||
    CONTROL.test(cleanSubject);
  const asksPlace = member && kind === "place";
  const badCountry = asksPlace && country[0] === undefined;
  const badPlace =
    asksPlace &&
    (cleanPlace === "" ||
      [...cleanPlace].length > CONTACT_LIMITS.place ||
      CONTROL.test(cleanPlace));
  const badEmail = !member && (cleanEmail.length > CONTACT_LIMITS.email || !EMAIL.test(cleanEmail));
  // DEC-739 — a link off the site is refused in its box as soon as it is there.
  const subjectLinked = hasForeignLink(subject);
  const placeLinked = asksPlace && hasForeignLink(place);
  const linkRefusal = (linked: boolean, field: string): Refusal | null =>
    linked ? { field, reason: "linkNotAllowed" } : null;
  const refusalOf = (bad: boolean, field: string): Refusal | null =>
    tried && bad ? { field, reason: "badValue" } : null;

  const send = async (text: string): Promise<boolean> => {
    // A double tap sends once: the second finds the first still on its way.
    if (busy.current) return false;
    setTried(true);
    if (badSubject || subjectLinked || placeLinked || badCountry || badPlace || badEmail)
      return false;
    const facts = asksPlace ? { country: country[0] ?? "", place: cleanPlace } : null;
    const reference = { topic: topic?.key ?? null, question };
    const letter = JSON.stringify([
      member ? kind : "",
      cleanSubject,
      text,
      cleanEmail,
      facts,
      reference,
    ]);
    const kept = attempt.current;
    const now: Attempt =
      kept !== null && kept.letter === letter ? kept : { client: newClientId(), letter };
    attempt.current = now;
    busy.current = true;
    setSending(true);
    setFailure(undefined);
    try {
      if (member) {
        await openCase({
          kind,
          subject: cleanSubject,
          text,
          client: now.client,
          facts,
          reference,
        });
        attempt.current = null;
        clearDraft();
        setSent({ road: "member" });
        return true;
      }
      const confirmation = await sendContact({
        subject: cleanSubject,
        text,
        email: cleanEmail,
        language,
        client: now.client,
        reference,
      });
      setSent({ road: "visitor", confirmation, email: cleanEmail });
      // A link that did not leave: the letter stays in the box, and Try again sends it again.
      if (confirmation === "notSent") return false;
      attempt.current = null;
      clearDraft();
      return true;
    } catch (error) {
      setFailure(error);
      return false;
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  if (sent?.road === "member")
    return (
      <div role="status" data-testid="contact-sent" className="space-y-2 text-sm">
        <p className="text-foreground">{t("contact.sent")}</p>
        <Link to="/account/requests" data-testid="contact-open-requests" className={STEP_LINK}>
          {t("contact.sent.open")}
        </Link>
      </div>
    );
  if (sent?.road === "visitor" && sent.confirmation === "sent")
    return (
      <p
        role="status"
        data-testid="contact-mail-sent"
        className="text-sm break-words text-foreground"
      >
        {tv("contact.mail.sent", { email: sent.email })}
      </p>
    );

  const notSent = sent?.road === "visitor" && failure === undefined;
  const composerFailure = ((): ComposerFailure | null => {
    if (notSent) return { words: t("contact.mail.notSent"), retry: notSent, step: null };
    if (failure === undefined) return null;
    const refusal = contactRefusal(failure);
    return {
      words: refusal.words(t, language),
      retry: refusal.step === "retry",
      step: <SendStep step={refusal.step} prefix="contact" />,
    };
  })();

  const kinds: readonly AudienceOption<MemberKind>[] = [
    { value: "help", label: t("contact.about.help") },
    { value: "privacy", label: t("contact.about.privacy") },
    { value: "place", label: t("contact.about.place") },
  ];
  const countries = markets.markets.map((market) => ({
    value: market.code,
    label:
      market.anchorId === null
        ? market.nameEn
        : entityName(
            "location",
            { id: market.anchorId, nameEn: market.nameEn, nameAm: null },
            entities,
          ),
  }));
  const subjectMax = formatNumber(CONTACT_LIMITS.subject, language);

  return (
    <div data-testid="contact-form" data-viewer={viewer} className="space-y-3">
      <MessageComposer
        sending={sending}
        enterSends={false}
        failure={composerFailure}
        onSend={send}
        draft={{ words, onWords: setWords }}
        label={t("messages.composer.label")}
        limit={TEXT_LIMIT}
        above={
          <>
            {topic === null ? null : (
              <p
                data-testid="contact-topic"
                className="flex min-h-11 flex-wrap items-center gap-x-3 text-sm text-foreground"
              >
                <span className="min-w-0 break-words font-medium">{topic.name}</span>
                {onChangeTopic === undefined ? null : (
                  <Button
                    type="button"
                    variant="link"
                    size="touch"
                    data-testid="contact-topic-change"
                    disabled={sending}
                    onClick={onChangeTopic}
                  >
                    {t("help.changeTopic")}
                  </Button>
                )}
              </p>
            )}
            {asked}
            {asksKind ? (
              <AudienceChoice
                legend={t("contact.about")}
                options={kinds}
                value={chosenKind}
                disabled={sending}
                onChange={setKind}
                testid="contact-about"
              />
            ) : null}
            {asksPlace ? (
              <>
                <FieldSelect
                  id={`${id}-country`}
                  field="country"
                  label={t("contact.place.country")}
                  required={true}
                  marked={false}
                  refusal={refusalOf(badCountry, "country")}
                  family={{ words: { badValue: "contact.refused.country" } }}
                  refusalTestId="contact-country-refused"
                  testId="contact-country"
                  options={countries}
                  value={country}
                  onChange={setCountry}
                  read={{
                    isLoading: markets.isLoading,
                    error: markets.failed ? markets.failure : null,
                    onRetry: markets.retry,
                  }}
                  subject={t("contact.place.countries")}
                />
                <Field
                  id={`${id}-place`}
                  field="place"
                  label={t("contact.place.name")}
                  required={true}
                  marked={false}
                  refusal={refusalOf(badPlace, "place") ?? linkRefusal(placeLinked, "place")}
                  family={{
                    words: {
                      badValue: "contact.refused.place",
                      linkNotAllowed: "messages.refused.linkNotAllowed",
                    },
                  }}
                  refusalValues={{ max: formatNumber(CONTACT_LIMITS.place, language) }}
                  refusalTestId="contact-place-refused"
                >
                  {(field) => (
                    <Input
                      {...field}
                      data-testid="contact-place"
                      value={place}
                      disabled={sending}
                      onChange={(event) => setPlace(event.target.value)}
                    />
                  )}
                </Field>
              </>
            ) : null}
            <Field
              id={`${id}-subject`}
              field="subject"
              label={t("contact.subject")}
              required={true}
              marked={false}
              refusal={refusalOf(badSubject, "subject") ?? linkRefusal(subjectLinked, "subject")}
              family={{
                words: {
                  badValue: "contact.refused.subject",
                  linkNotAllowed: "messages.refused.linkNotAllowed",
                },
              }}
              refusalValues={{ max: subjectMax }}
              refusalTestId="contact-subject-refused"
            >
              {(field) => (
                <Input
                  {...field}
                  data-testid="contact-subject"
                  value={subject}
                  disabled={sending}
                  onChange={(event) => setSubject(event.target.value)}
                />
              )}
            </Field>
            {suggestions?.(`${subject}\n${words}`)}
            {member ? null : (
              <Field
                id={`${id}-email`}
                field="email"
                label={t("contact.email")}
                required={true}
                marked={false}
                refusal={refusalOf(badEmail, "email")}
                family={{ words: { badValue: "contact.refused.email" } }}
                refusalTestId="contact-email-refused"
              >
                {(field) => (
                  <Input
                    {...field}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    dir="ltr"
                    data-testid="contact-email"
                    value={email}
                    disabled={sending}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                )}
              </Field>
            )}
          </>
        }
      />
      {member ? (
        <p data-testid="contact-answer-in" className="text-sm text-muted-foreground">
          {t("contact.answerIn")}
        </p>
      ) : null}
    </div>
  );
}

export default ContactForm;
