import { pageHead } from "@/lib/page-head";
import { certifyRefusal } from "@/features/legal/certify-refusal";
import { rememberRevealIntent, takeRevealIntent } from "@/features/ad-page/reveal-intent";
import { saveIntentStep } from "@/features/ad-page/save-intent";
import { useSavedState } from "@/features/ad-page/use-saved-state";
import { ShareAd } from "@/features/ad-page/share-ad";
import { sharePriceText } from "@/features/ad-page/share-price-text";
import { SimilarAds } from "@/features/ad-page/similar-ads";
import { CompareOnAdPlace } from "@/features/compare/compare-place";
import { RecentPlace } from "@/features/recent/recent-place";
import { ListingQuestions } from "@/features/ad-page/listing-questions";
import type { AskSellerState } from "@/features/ad-page/listing-questions-rows";
import type { AskChoice } from "@/features/messages/message-sheet-body";
import { ReportAd } from "@/features/ad-page/report-ad";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { cn } from "@/lib/utils";
import { safeReturnPath } from "@/lib/return-path";
import { siteHref } from "@/lib/safe-href";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { adJsonLd } from "@/features/ad-page/json-ld";
import { saveListing, unsaveListing } from "@/features/ad-page/save";
import { revealContact, type ContactState } from "@/features/ad-page/contact";
import { countView } from "@/features/ad-page/count-view";
import { readListingMessaging } from "@/features/ad-page/listing-messaging";
import { LazyMessageSheet } from "@/features/messages/message-sheet-lazy";
import { useReplySpeed } from "@/features/messages/use-reply-speed";
import { useIsMobile } from "@/hooks/use-mobile";
import { errorText } from "@/lib/error-text";
import { readSellerReview } from "@/features/seller/seller-review";
import { useShell } from "@/components/shell-context";
import { fill } from "@/lib/fill";
import { createFileRoute, Link, notFound, redirect, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequest } from "@tanstack/react-start/server";
import { PageShell } from "@/components/layout/page-shell";
import { FailureNotice } from "@/components/shell/failure-notice";
import { ListingDetail } from "@/features/posting/preview/listing-detail";
import { adPageLookOf, cardLookOf } from "@/components/marketplace/card-tier";
import { TierFlag, TierTag } from "@/components/marketplace/tier-flag";
import {
  adPageLevelName,
  adPageView,
  adTranslationOf,
  withAdTranslation,
} from "@/features/ad-page/public-listing";
import { AdTranslationNote } from "@/features/ad-page/ad-translation-note";
import { ownValue } from "@/lib/own-key";
import { ribbonOf, SOLD_RIBBON } from "@/features/feed/feed-page";
import { LANGUAGE_STAR_COOKIE, useI18n } from "@/i18n";
import { AdPageInputSchema } from "@/lib/schemas/server-fns";

const readAdPageFn = createServerFn({ method: "GET" })
  .validator(AdPageInputSchema)
  .handler(async ({ data }) => {
    const { readAdPage } = await import("@/server/ad-page");
    // Stage 2 b9 — the reader's language is the one the server draws pages in (the device star's
    // cookie, read by the root the same way); the read answers that language's checked translation.
    const answer = await readAdPage(
      getRequest(),
      data.slug,
      getCookie(LANGUAGE_STAR_COOKIE) ?? null,
    );
    if (answer.kind === "rate") console.error("[ssr-error] /l rateLimited");
    return answer;
  });

export const Route = createFileRoute("/l/$slug")({
  loader: async ({ params }) => {
    const answer = await readAdPageFn({ data: { slug: params.slug } });
    if (answer.kind !== "ad") throw notFound();
    if (`/l/${params.slug}` !== answer.canonical) {
      throw redirect({ href: safeReturnPath(answer.canonical), statusCode: 301 });
    }
    return answer;
  },
  notFoundComponent: GonePage,
  head: ({ loaderData, matches }) => {
    if (!loaderData) return {};
    const { doc, canonical } = loaderData;
    const head = pageHead(
      "head.site.pattern.title",
      null,
      null,
      doc.title,
      undefined,
      doc.description.slice(0, 160),
    );
    const root = matches[0]?.loaderData as { origin?: string } | undefined;
    const url = root?.origin ? siteHref(root.origin, canonical) : null;
    const image = root?.origin
      ? doc.photos.length > 0
        ? `${root.origin}/l/${doc.public_id}/photo.jpg`
        : doc.category?.illustration_url
          ? new URL(doc.category.illustration_url, root.origin).href
          : null
      : null;
    return {
      meta: [
        ...head.meta,
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(url ? [{ property: "og:url", content: url }] : []),
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
        ...(doc.is_sold ? [{ name: "robots", content: "noindex" }] : []),
      ],
      links: url ? [{ rel: "canonical", href: url }] : [],
      scripts: url ? [{ type: "application/ld+json", children: adJsonLd(doc, url, image) }] : [],
    };
  },
  component: AdPage,
});

function GonePage() {
  const { t } = useI18n();
  return (
    <PageShell as="main" width="wide" data-testid="ad-page-gone">
      <h1 className="text-xl font-semibold text-foreground">{t("adPage.gone.title")}</h1>
      <p className="text-sm text-muted-foreground">{t("adPage.gone.body")}</p>
      <Link
        to="/"
        data-testid="ad-page-gone-home"
        className="text-primary underline underline-offset-4"
      >
        {t("adPage.gone.home")}
      </Link>
    </PageShell>
  );
}

/**
 * P-1c turn (b) (D315) — the ad page's Guide: its parts in reading order (the
 * photos, the title box, the facts, the description, the seller, the place,
 * Save and Share, Report), texts under `adPage.guide.*` in the guide layer;
 * next: Post an ad, in both sign-in states.
 */
const GUIDE: BlockGuideSpec = { prefix: "adPage", next: { to: "/post" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "photos" },
  { key: "title" },
  { key: "facts" },
  { key: "description" },
  { key: "seller" },
  { key: "location" },
  { key: "save" },
  { key: "report" },
];

function AdPage() {
  const navigate = useNavigate();
  const { doc, canonical, photoLinks } = Route.useLoaderData();
  const countedId = useRef<string | null>(null);
  const { user, authLoading } = useShell();
  // the reveal is a tap: a signed-in tap on Show contact, or a signed-out tap on
  // Contact seller in this tab within the last 15 minutes, carried through the
  // sign-in by a tab-only intent (D201 §14 — never an address)
  const [contactState, setContactState] = useState<ContactState>({ kind: "idle" });
  const {
    saved,
    owner: viewerOwns,
    count: saveCount,
    failure: viewerFailure,
    askAgain: askViewerAgain,
    beginWrite,
  } = useSavedState(user?.id ?? null, doc.public_id, doc.counts.saves);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveRefusal, setSaveRefusal] = useState<
    "rateLimited" | "gone" | "limit" | "failed" | null
  >(null);
  // L22c, L5C — what the refusal names: the save dial's reset instant, or the limit of saved ads.
  const [saveSaid, setSaveSaid] = useState<{ until?: string; most?: string }>({});
  // INC-1191 (F1-7a) — the seller is known from the signed-in read of the viewer's state
  // (`viewerOwns`, also true after a reload); `ownAd` stays for a refusal that proved it first
  // (a Save or Report the door refused as the ad's own), so the page never offers either twice.
  const [ownAd, setOwnAd] = useState(false);
  const ownsAd = ownAd || viewerOwns;
  useEffect(() => {
    setOwnAd(false);
    setSaveRefusal(null);
  }, [user?.id, doc.public_id, doc.counts.saves]);
  const onToggle = () => {
    if (saveBusy || saved === null || user === null || ownsAd) return;
    setSaveBusy(true);
    setSaveRefusal(null);
    const applyWrite = beginWrite();
    void (saved ? unsaveListing(doc.public_id) : saveListing(doc.public_id))
      .then((answer) => {
        if (answer.ok) {
          applyWrite(answer);
        } else if (answer.reason === "ownListing") setOwnAd(true);
        else {
          const { ok: _ok, reason, ...said } = answer;
          setSaveRefusal(
            reason === "listingNotAvailable" ? "gone" : reason === "savedLimit" ? "limit" : reason,
          );
          setSaveSaid(said);
        }
      })
      .finally(() => setSaveBusy(false));
  };
  // INC-1192 — a Save tapped signed out returns with #save; consumed once per arrival.
  const saveIntent = useRef(false);
  useEffect(() => {
    let step = saveIntentStep({
      hash: window.location.hash,
      pending: saveIntent.current,
      viewer: authLoading ? "unknown" : user === null ? "signedOut" : "signedIn",
      saved,
      busy: saveBusy,
    });
    if (step === "clear") {
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, "", pathname + search);
      saveIntent.current = true;
      step = saveIntentStep({ hash: "", pending: true, viewer: "signedIn", saved, busy: saveBusy });
    }
    if (step === "wait") return;
    if (step === "save") onToggle();
    saveIntent.current = false;
  });
  // N1b-2c (INC-977, R3) — the owner's own ad page tells them their name is held; the
  // public read already shows them the neutral label. Asked only of the owner; a failed read is
  // said, with a way to ask again (INC-1696) — the page never claims "not held".
  const [underReview, setUnderReview] = useState(false);
  const [reviewFailure, setReviewFailure] = useState<unknown>(null);
  const [reviewAttempt, setReviewAttempt] = useState(0);
  const owner = user !== null && (doc.viewer.owner || ownsAd);
  useEffect(() => {
    setUnderReview(false);
    setReviewFailure(null);
    if (!owner) return;
    let active = true;
    readSellerReview().then(
      (held) => {
        if (active) setUnderReview(held);
      },
      (error: unknown) => {
        console.error("[seller-review] my_seller_line", error);
        if (active) setReviewFailure(error);
      },
    );
    return () => {
      active = false;
    };
  }, [owner, reviewAttempt]);
  const revealing = useRef(false);
  const returnedReveal = useRef<string | null>(null);
  /** One reveal through the contact door, its state written to the place that asked (the block or the sheet). */
  const reveal = useCallback(
    (write: (state: ContactState) => void) => {
      if (revealing.current) return;
      revealing.current = true;
      write({ kind: "loading" });
      void revealContact(doc.public_id)
        .then((answer) => {
          if (answer.ok) {
            write({ kind: "revealed", channels: answer.channels });
          } else if (answer.reason === "acceptanceRequired") {
            certifyRefusal("acceptanceRequired", navigate);
            write({ kind: "idle" });
          } else {
            write(
              answer.until === undefined
                ? { kind: "refused", reason: answer.reason }
                : { kind: "refused", reason: answer.reason, until: answer.until },
            );
          }
        })
        .finally(() => {
          revealing.current = false;
        });
    },
    [doc.public_id, navigate],
  );
  // LX1 part 2 (DEC-658) — Show contact opens the message box where the ad takes a message: the
  // tap asks `listing_messaging` once; an ad that takes none, the caller's own ad and a failed ask
  // (logged) reveal the contacts in the block, exactly as before. The sheet arrives on demand and
  // has its own reveal state, so the block keeps Show contact while the sheet lists the contacts.
  const [sheet, setSheet] = useState<{
    conversation: string | null;
    awayUntil: string | null;
  } | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetContact, setSheetContact] = useState<ContactState>({ kind: "idle" });
  const asking = useRef(false);
  const phone = useIsMobile();
  // DEC-721 (INC-1721) — an ad whose seller shows no channel has nothing to reveal: its tap asks
  // only whether the ad takes a message, spends no look, and a "no" is said in the block.
  const noChannels = doc.contact_channels.length === 0;
  const [sellerClosed, setSellerClosed] = useState(false);
  // DEC-672 — Ask seller, at the end of the questions under the ad: what its tap's ask answered,
  // and how the sheet was opened last (Ask seller opens it with Public question chosen).
  const [askState, setAskState] = useState<AskSellerState>("idle");
  const [opening, setOpening] = useState<{ at: number; choice: AskChoice }>({
    at: 0,
    choice: "private",
  });
  // DEC-722 — the seller's preferred channel, for the sheet's list (null where it is Messages).
  const preferredChannel =
    doc.preferred !== undefined &&
    doc.preferred !== "messages" &&
    doc.contact_channels.includes(doc.preferred)
      ? doc.preferred
      : null;
  useEffect(() => {
    setSheet(null);
    setSheetOpen(false);
    setSheetContact({ kind: "idle" });
    setSellerClosed(false);
    setAskState("idle");
  }, [user?.id, doc.public_id]);
  /** Every opening says what it chose, so a sheet asked in public before opens on a message again. */
  const openSheet = useCallback((choice: AskChoice) => {
    setOpening((now) => ({ at: now.at + 1, choice }));
    setSheetOpen(true);
  }, []);
  const onReveal = useCallback(() => {
    if (sheet !== null) {
      openSheet("private");
      return;
    }
    if (asking.current || revealing.current) return;
    // INC-1722 — the document says the market has messages off: nothing to ask, the contacts are
    // revealed at once (an ad with no channel draws its sentence and no button, so never taps).
    if (doc.messaging === false) {
      if (!noChannels) reveal(setContactState);
      return;
    }
    asking.current = true;
    setContactState({ kind: "loading" });
    void readListingMessaging(doc.public_id)
      .then(
        (answer) => {
          // INC-1824: a talk already there is opened whatever the ad's state: it says itself
          // whether anything more can be written in it.
          if ((answer.open || answer.conversation !== null) && !answer.own) {
            setContactState({ kind: "idle" });
            setSheet({ conversation: answer.conversation, awayUntil: answer.awayUntil });
            openSheet("private");
          } else if (noChannels) {
            setContactState({ kind: "idle" });
            if (answer.own) setOwnAd(true);
            // The seller takes no message now; the door never says why, and no screen may guess.
            else setSellerClosed(true);
          } else reveal(setContactState);
        },
        (error: unknown) => {
          console.warn(`[messages] listing_messaging: ${errorText(error)}`);
          if (noChannels) setContactState({ kind: "refused", reason: "failed" });
          else reveal(setContactState);
        },
      )
      .finally(() => {
        asking.current = false;
      });
  }, [doc.public_id, doc.messaging, noChannels, openSheet, reveal, sheet]);
  const onSheetReveal = useCallback(() => reveal(setSheetContact), [reveal]);
  // The tap on Ask seller asks `listing_messaging` as Show contact does, once, unless the sheet
  // already knows. Open: the sheet with Public question chosen. Not open, the caller's own ad
  // (a shop's member) and a failed ask (logged) are said beside the button; nothing is revealed.
  const onAsk = useCallback(() => {
    if (sheet !== null) {
      openSheet("public");
      return;
    }
    if (asking.current || revealing.current) return;
    asking.current = true;
    setAskState("loading");
    void readListingMessaging(doc.public_id)
      .then(
        (answer) => {
          if (answer.own) {
            setOwnAd(true);
            setAskState("own");
          } else if (answer.open) {
            setAskState("idle");
            setSheet({ conversation: answer.conversation, awayUntil: answer.awayUntil });
            openSheet("public");
          } else setAskState("closed");
        },
        (error: unknown) => {
          console.warn(`[messages] listing_messaging: ${errorText(error)}`);
          setAskState("failed");
        },
      )
      .finally(() => {
        asking.current = false;
      });
  }, [doc.public_id, openSheet, sheet]);
  // LX1 part 3 — the seller's usual reply time, asked after the first paint for a live ad: a
  // failed read draws no line (a wrong line is worse than none); null draws none.
  const replyMinutes = useReplySpeed(doc.public_id, !doc.is_sold);
  const [contactFocusOnReturn, setContactFocusOnReturn] = useState(false);
  useEffect(() => {
    if (authLoading || user === null || doc.is_sold || returnedReveal.current === doc.public_id)
      return;
    returnedReveal.current = doc.public_id;
    // DEC-196 — the return carries the visitor back to the contact; it never reveals.
    if (takeRevealIntent(doc.public_id)) setContactFocusOnReturn(true);
  }, [authLoading, user, doc.is_sold, doc.public_id]);
  useEffect(() => {
    if (countedId.current === doc.public_id) return;
    countedId.current = doc.public_id;
    void countView(doc.public_id);
  }, [doc.public_id]);
  const { t, tv, language } = useI18n();
  // INC-958 — one view (and one pin) per document and language, so the map effects run once.
  // Stage 2 C2 (screen law 10) — a translation into the page's language is drawn in place of the
  // ad's words, with the original one tap away; any other answer draws the original.
  const translation = useMemo(() => adTranslationOf(doc, language), [doc, language]);
  const [showingOriginal, setShowingOriginal] = useState(false);
  const shown = useMemo(
    () => (translation === null || showingOriginal ? doc : withAdTranslation(doc, translation)),
    [doc, translation, showingOriginal],
  );
  const view = useMemo(() => adPageView(shown, language), [shown, language]);
  // Sage S5 (spec §12) — a badged ad's flag on its main photo and its tag above the title.
  // P-2 (c) c2a (DEC-351 §8, ruling 6 §3) — the look and the word are the document's own:
  // no store and no read, so a direct landing draws its flag from the server's answer.
  const badgeLook = view.look === null ? null : cardLookOf(view.look).badge;
  const levelWord = adPageLevelName(doc, language);
  const badge =
    badgeLook === null || levelWord === null || view.tier === null
      ? null
      : { levelKey: view.tier, name: levelWord, look: badgeLook };
  const sharePrice = sharePriceText(
    {
      mode: doc.price.mode,
      amount: doc.price.amount,
      currency: doc.price.currency,
      period: doc.price.period,
      bp: doc.price.bp,
      unit: view.basisLabel ?? null,
    },
    { t, tv },
    language,
  );
  const soldKey = doc.sold_word === null ? undefined : ownValue(SOLD_RIBBON, doc.sold_word);
  const ribbonKey = ribbonOf({
    soldWord: doc.sold_word,
    closed: false,
    reserved: doc.reserved,
    priceReduced: doc.price.was !== null,
  })[0];
  return (
    <PageShell as="main" width="wide" data-testid="ad-page">
      {reviewFailure === null ? null : (
        <FailureNotice
          error={reviewFailure}
          testid="ad-page-review-error"
          subject={t("adPage.reviewError")}
          size="line"
          onRetry={() => setReviewAttempt((n) => n + 1)}
        />
      )}
      <ListingDetail
        {...view}
        photoLinks={photoLinks}
        translationNote={
          translation === null ? null : (
            <AdTranslationNote
              showingOriginal={showingOriginal}
              onToggle={() => setShowingOriginal((current) => !current)}
            />
          )
        }
        tierFlag={badge === null ? null : <TierFlag {...badge} on="photo" />}
        tierTag={badge === null ? null : <TierTag {...badge} />}
        share={
          <>
            <ShareAd
              publicId={doc.public_id}
              canonicalPath={canonical}
              title={doc.title}
              priceText={sharePrice}
              ink={adPageLookOf(view.look).ink}
            />
            {/* L5K — an ad for sale may be set beside another of its category. */}
            {doc.category === null || doc.is_sold ? null : (
              <CompareOnAdPlace
                publicId={doc.public_id}
                category={doc.category.id}
                ink={adPageLookOf(view.look).ink}
              />
            )}
          </>
        }
        guide={
          <PageGuide
            spec={GUIDE}
            title={doc.title}
            parts={GUIDE_PARTS}
            className={cn(
              "h-auto min-h-11 gap-2 px-0 font-semibold hover:bg-transparent",
              adPageLookOf(view.look).ink,
            )}
          />
        }
        publicCounts={{ views: doc.counts.views, shares: doc.counts.shares }}
        sellerAdsKey={doc.seller.alias === null ? null : doc.seller.alias.toLowerCase()}
        sellerUnderReview={underReview}
        sellerReplyMinutes={replyMinutes}
        ribbon={ribbonKey ? t(ribbonKey) : null}
        soldBadge={doc.is_sold && soldKey !== undefined ? t(soldKey) : null}
        save={
          ownsAd
            ? undefined
            : {
                viewer: authLoading ? "unknown" : user === null ? "signedOut" : "signedIn",
                saved,
                count: saveCount,
                busy: saveBusy,
                refusal: saveRefusal,
                ...saveSaid,
                ...(viewerFailure === null
                  ? {}
                  : { unknown: { error: viewerFailure, onRetry: askViewerAgain } }),
                signInTo: { to: "/auth", search: { return: `${canonical}#save` } },
                onToggle,
              }
        }
        report={
          ownsAd ? undefined : (
            <ReportAd
              publicId={doc.public_id}
              subjectTitle={doc.title}
              viewer={authLoading ? "unknown" : user === null ? "signedOut" : "signedIn"}
              signInTo={{ to: "/auth", search: { return: `${canonical}#report` } }}
              onOwn={() => setOwnAd(true)}
            />
          )
        }
        contact={{
          viewer: authLoading ? "unknown" : user === null ? "signedOut" : "signedIn",
          signInTo: { to: "/auth", search: { return: `${canonical}#contact` } },
          onSignInTap: () => rememberRevealIntent(doc.public_id),
          focusOnReturn: contactFocusOnReturn,
          state: contactState,
          onReveal,
          sellerClosed,
          ...(doc.messaging === undefined ? {} : { messaging: doc.messaging }),
          whatsappText: tv("adPage.contact.whatsappText", { url: canonical }),
        }}
      />
      {sheet === null ? null : (
        <Suspense fallback={null}>
          <LazyMessageSheet
            open={sheetOpen}
            onOpenChange={setSheetOpen}
            listing={doc.public_id}
            conversation={sheet.conversation}
            awayUntil={sheet.awayUntil}
            preferred={preferredChannel}
            opening={opening}
            contact={sheetContact}
            onReveal={onSheetReveal}
            offered={!noChannels}
            whatsappText={tv("adPage.contact.whatsappText", { url: canonical })}
            enterSends={!phone}
          />
        </Suspense>
      )}
      {/* DEC-672 — the questions the seller answered in public, after the ad's details and before
          the similar ads; the door answers none for an ad that is not live. Ask seller is for a
          signed-in person who is not the owner, where the market's messages are not off. The page
          is kept from ad to ad, so this section and the next are keyed by the ad: neither draws
          one ad's rows under another. */}
      <ListingQuestions
        key={`questions-${doc.public_id}`}
        listing={doc.public_id}
        ask={
          user !== null &&
          !doc.viewer.owner &&
          doc.messaging !== false &&
          (!ownsAd || askState === "own")
            ? { state: askState, onAsk }
            : null
        }
      />
      {/* D201 §12 — similar ads: never on a sold ad, never for the owner. The
          document carries no internal listing id, so the ad is excluded by its
          public id. INC-704: the component draws its own card frame, only when
          it has cards. */}
      {!doc.is_sold && !doc.viewer.owner && !ownsAd && doc.category !== null ? (
        <SimilarAds
          key={`similar-${doc.public_id}`}
          categoryId={doc.category.id}
          placeId={doc.places.location_id}
          excludeId={doc.public_id}
        />
      ) : null}
      {/* L5C — the ads this device opened before this one. */}
      <RecentPlace seen={doc.public_id} />
    </PageShell>
  );
}
