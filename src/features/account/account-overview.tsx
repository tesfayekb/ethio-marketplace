import { LoadingState } from "@/components/ui/loading-state";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { ContentGrid } from "@/components/layout/content-grid";
import { PageHeader } from "@/components/layout/page-header";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { useShell } from "@/components/shell-context";
import { useI18n, type MessageKey } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";

import { CHANNEL_LABELS, savedChannels } from "./saved-channels";
import { PausedSection } from "./paused-section";
import { SavedNewest } from "./saved-newest";
import { StandingCard } from "./standing-card";
import {
  GROUP_LABEL,
  LISTING_GROUPS,
  readMyListings,
  totalOf,
  type GroupCounts,
} from "@/features/my-listings/my-listings";
import { dateFormatter } from "@/lib/format";
import { formatCountryName } from "@/lib/reader-locale";
import { currentSession } from "@/lib/supabase-door";
import { readSellerReview } from "@/features/seller/seller-review";
import { SellerReviewNotice } from "@/features/seller/seller-review-notice";
import { FailureNotice } from "@/components/shell/failure-notice";
import { NoticeList } from "@/features/notices/notice-list";
import { NOTICE_EMPTY } from "@/features/notices/notice-words";
import { CARD_NOTICES_KEY, readPanelNotices } from "@/features/notices/notices-service";

/** INC-1646: the stored code of a seller's kind is drawn as the word the posting step uses. */
const SELLER_TYPE_WORD: Readonly<Record<string, MessageKey>> = {
  person: "post.who.typePerson",
  business: "post.who.typeBusiness",
};

type Profile = {
  seller_alias: string | null;
  seller_type: string | null;
  business_name: string | null;
  display_name: string;
  home_country_code: string | null;
  first_name: string | null;
  last_name: string | null;
  contact_prefs: unknown;
};

type State = {
  profile: Profile | null;
  memberSince: string | null;
  /** Bundle 16 turn 2 (INC-469) — the six groups of My listings, counted by the door. */
  counts: GroupCounts | null;
  /** N1b-2c (INC-977) — the owner's name is held for review. */
  underReview: boolean;
  error: boolean;
};

const initialState: State = {
  profile: null,
  memberSince: null,
  counts: null,
  underReview: false,
  error: false,
};

/** The signed-in Account overview, composed only from existing owner reads. */
/**
 * P-1c turn (b) (D315) — the page's Guide: the profile card, the contact
 * channels, the listing counts and the legal card, in reading order; texts under
 * `account.guide.*` in the guide layer; next: Settings.
 */
const GUIDE: BlockGuideSpec = { prefix: "account", next: { to: "/settings" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "profile" },
  { key: "standing" },
  { key: "channels" },
  { key: "counts" },
  { key: "legal" },
];

type Caught<T> = { ok: true; value: T } | { ok: false; error: unknown };

/** INC-1692 — a read settled to its value or its own failure: it never rejects. */
function caught<T>(read: PromiseLike<T>): Promise<Caught<T>> {
  return Promise.resolve(read).then(
    (value): Caught<T> => ({ ok: true, value }),
    (error: unknown): Caught<T> => ({ ok: false, error }),
  );
}

export function AccountOverview() {
  const { t, language } = useI18n();
  // LS2H Part 2, LS3A — the card's three newest notices of the Account panel (its own panel),
  // through the notices' one list and service.
  const notices = useQuery({
    queryKey: CARD_NOTICES_KEY,
    queryFn: () => readPanelNotices("account", 3),
    retry: false,
  });
  const { user } = useShell();
  const [state, setState] = useState<State>(initialState);
  const [loading, setLoading] = useState(true);
  // DEC-464 — the failure itself, for the notice's reason, and the attempt Retry starts again.
  const [failure, setFailure] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (user === null) return;
    let active = true;
    void (async () => {
      // Turn 34c-5 (INC-933) — the member-since date from the door's session read (local), not
      // a server round trip (`auth.getUser()` was one); a read that failed is the page's error.
      // INC-1692 — each of the four reads is caught to its own failure, so nothing rejects out of
      // this effect and the notice gets the first read that failed, with that read's reason.
      const [read, profile, listings, review] = await Promise.all([
        // A session the door could not read is this read's failure: unknown, never signed out.
        currentSession().then(
          (read): Caught<typeof read.session> =>
            read.failed
              ? { ok: false, error: new TypeError("Failed to fetch") }
              : { ok: true, value: read.session },
          (error: unknown): Caught<never> => ({ ok: false, error }),
        ),
        caught(
          supabase
            .from("profiles")
            .select(
              "seller_alias,seller_type,business_name,display_name,home_country_code,first_name,last_name,contact_prefs",
            )
            .eq("user_id", user.id)
            .maybeSingle(),
        ),
        // Bundle 16 turn 2 (INC-469) — the counts of the six groups come from the
        // door that serves My listings (one row asked for; the counts cover all),
        // so no status is mapped twice and none can fall through to a wrong word.
        caught(readMyListings("live", 1, 0)),
        // N1b-2c (INC-977) — a failed review read is the page's error, never "not held".
        caught(readSellerReview()),
      ]);
      if (!active) return;
      if (!review.ok) console.error("[seller-review] my_seller_line", review.error);
      const failed = !read.ok
        ? read.error
        : !profile.ok
          ? profile.error
          : profile.value.error !== null
            ? profile.value.error
            : !listings.ok
              ? listings.error
              : !review.ok
                ? review.error
                : undefined;
      if (failed !== undefined || !read.ok || !profile.ok || !listings.ok || !review.ok) {
        setFailure(failed);
        setState((current) => ({ ...current, error: true }));
        setLoading(false);
        return;
      }
      setState({
        profile: profile.value.data,
        memberSince: read.value?.user.created_at ?? null,
        counts: listings.value.counts,
        underReview: review.value,
        error: false,
      });
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [user, attempt]);

  return (
    <PageShell as="main" width="wide" data-testid="account-page-shell">
      <PageHeader
        title={t("account.overview.title")}
        guide={<PageGuide spec={GUIDE} title={t("account.overview.title")} parts={GUIDE_PARTS} />}
      />
      {/* lovable-lx2 part 2b — a paused account says so first, above every other section. */}
      <PausedSection />
      {loading ? (
        <LoadingState label={t("common.loading")} className="mt-4 text-sm text-muted-foreground" />
      ) : null}
      {state.error ? (
        <FailureNotice
          error={failure}
          testid="account-overview-failed"
          className="mt-4"
          subject={t("account.overview.loadError")}
          onRetry={() => {
            setLoading(true);
            setState((current) => ({ ...current, error: false }));
            setAttempt((n) => n + 1);
          }}
        />
      ) : null}
      {!loading && !state.error ? (
        <ContentGrid className="mt-6">
          <Section title={t("account.overview.profile")} testid="account-profile-card">
            <dl className="mt-4 grid gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">{t("account.overview.alias")}</dt>
                <dd className="text-foreground">
                  {state.profile?.seller_alias ?? t("account.overview.notSet")}
                </dd>
                <dd className="mt-1">
                  <SellerReviewNotice
                    underReview={state.underReview}
                    testId="account-seller-review"
                  />
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t("account.overview.sellerType")}</dt>
                <dd className="text-foreground">
                  {t(
                    SELLER_TYPE_WORD[state.profile?.seller_type ?? ""] ?? "account.overview.notSet",
                  )}
                </dd>
              </div>
              {state.profile?.business_name ? (
                <div>
                  <dt className="text-muted-foreground">{t("account.overview.business")}</dt>
                  <dd className="text-foreground">{state.profile.business_name}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-muted-foreground">{t("account.overview.memberSince")}</dt>
                <dd className="text-foreground">
                  {state.memberSince
                    ? dateFormatter("day", language).format(new Date(state.memberSince))
                    : t("account.overview.notSet")}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t("account.overview.homeCountry")}</dt>
                <dd className="text-foreground" data-testid="account-home-country">
                  {state.profile?.home_country_code
                    ? formatCountryName(state.profile.home_country_code, language)
                    : t("account.overview.notSet")}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t("account.overview.fullName")}</dt>
                <dd className="text-foreground" data-testid="account-profile-name">
                  {[state.profile?.first_name, state.profile?.last_name]
                    .filter(
                      (part): part is string => typeof part === "string" && part.trim() !== "",
                    )
                    .join(" ") || t("account.overview.notSet")}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t("account.overview.channels")}</dt>
                <dd className="text-foreground">
                  {savedChannels(state.profile?.contact_prefs ?? null).length === 0 ? (
                    t("account.overview.notSet")
                  ) : (
                    <ul className="grid gap-1" data-testid="account-profile-channels">
                      {savedChannels(state.profile?.contact_prefs ?? null).map((entry) => (
                        <li key={entry.channel} data-channel={entry.channel}>
                          <span className="text-muted-foreground">
                            {t(CHANNEL_LABELS[entry.channel])}:{" "}
                          </span>
                          <bdi dir="ltr">{entry.value}</bdi>{" "}
                          <span className="text-xs text-muted-foreground">
                            {t(
                              entry.show
                                ? "account.overview.channelShown"
                                : "account.overview.channelHidden",
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>
            </dl>
            <Button asChild variant="outline" className="mt-4 min-h-11">
              <Link to="/settings">{t("account.overview.editProfile")}</Link>
            </Button>
          </Section>
          {/* LX1 part 3 — the caller's standing, its own read and its own failure. */}
          <StandingCard />
          <Section title={t("account.overview.listings")} testid="account-listings-card">
            {state.counts === null || totalOf(state.counts) === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                {t("account.overview.noListings")}
              </p>
            ) : (
              <dl className="mt-3 grid grid-cols-2 gap-3" data-testid="account-listings-counts">
                {LISTING_GROUPS.filter((group) => (state.counts?.[group] ?? 0) > 0).map((group) => (
                  <div key={group} data-group={group}>
                    <dt className="text-xs text-muted-foreground">{t(GROUP_LABEL[group])}</dt>
                    <dd className="text-lg font-semibold text-foreground">
                      {state.counts?.[group]}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <Button asChild variant="outline" className="mt-4 min-h-11">
              <Link to="/my-listings" data-testid="account-open-listings">
                {t("account.overview.openListings")}
              </Link>
            </Button>
          </Section>
          {/* The design review of 2 Jan 2027, item 6 — the newest saved ads, the card's own read. */}
          <Section title={t("account.overview.saved")} testid="account-saved-card">
            <SavedNewest />
          </Section>
          <Section title={t("account.overview.notifications")} testid="account-notifications-card">
            <div className="mt-3">
              <NoticeList
                items={notices.data?.items ?? []}
                next={null}
                loading={notices.isPending}
                error={notices.error ?? undefined}
                onRetry={() => void notices.refetch()}
                empty={NOTICE_EMPTY.account}
              />
            </div>
            <Button asChild variant="outline" className="mt-4 min-h-11">
              <Link to="/account/notifications" data-testid="account-notifications-more">
                {t("nav.notifications")}
              </Link>
            </Button>
          </Section>
          <Section title={t("account.legal.title")} testid="account-legal-card">
            <p className="mt-3 text-sm text-muted-foreground">{t("account.legal.body")}</p>
            <Button asChild variant="outline" className="mt-4 min-h-11">
              <Link to="/account/legal" data-testid="account-open-legal">
                {t("account.legal.open")}
              </Link>
            </Button>
          </Section>
          <Section title={t("account.overview.quickActions")} testid="account-actions-card">
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild>
                <Link to="/post">{t("nav.postListing")}</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/settings">{t("nav.signInSecurity")}</Link>
              </Button>
            </div>
          </Section>
        </ContentGrid>
      ) : null}
    </PageShell>
  );
}

export default AccountOverview;
