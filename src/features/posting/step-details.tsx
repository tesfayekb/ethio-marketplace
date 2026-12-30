import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useState, useRef } from "react";

import { useI18n } from "@/i18n";

import { loadAttributeOptions, type AttrOption } from "./attribute-options";
import { heldChoices } from "./catalog-held-answers";
import { buildTitle } from "./build-title";
import { useCatalogScope } from "./catalog-scope";
import { Field } from "./field";
import { controlClass } from "@/components/forms/control-class";
import { peekAssist, requestAssist, type AttrDef } from "./posting-service";
import { draftRefusalKey, fill, refusalFor } from "./refusal-text";
import { ASSIST_TRIES, type Refusal } from "./types";
import { looksLikeContact } from "./contact-like";
import { checkText, mergeRefusals } from "./validate";

/** Step 12 — the built title last written into the box, remembered per draft. */
const builtKey = (listingId: string) => `post-built-title:${listingId}`;
/** Step 12 — set once the seller edits the title: it is theirs from then on. */
const ownKey = (listingId: string) => `post-built-title-own:${listingId}`;
function readSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeSession(key: string, value: string | null) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch {
    // Storage refused (private mode): the built title still fills once, it just isn't remembered.
  }
}

/**
 * U6-C1b / U6-C1-R2 — STEP 4: TITLE, DESCRIPTION AND THE WRITING HELP (DEC-072).
 *
 * THE ASSIST IS A SUGGESTION, NEVER AN AUTHOR. It is grounded in what the seller
 * already gave — the category path, the step-3 answers, their own draft words and
 * the first three photos — and the answer arrives as a SUGGESTION beside the
 * fields, not into them: the seller reads it, then presses "Use this one". Their
 * own text stays editable throughout, so authorship never leaves them.
 *
 * EVERY TRY IS KEPT. Up to five suggestions build a short history, each one
 * offered for use, each one told to take a different angle from the ones before.
 * The budget belongs to the DOOR (five per listing) and the remaining count is
 * said in words — never a button that silently stops working. Bundle 18 turn 1
 * (INC-669): the count is the door's FROM THE START — a fresh screen (the Edit;
 * a draft reopened) asks the route what is left before any try (a peek that
 * spends nothing) and prints the counter only once it knows, so an ad that
 * spent tries on its first posting never reads "5 of 5".
 *
 * A provider that cannot answer says so in words (F4); it never writes a
 * placeholder.
 */

/**
 * INC-342 — the DOOR is the authority (validate_listing_draft step 5): title
 * 1–120, description ≤ 5000. The form follows it; the AI assist keeps its own
 * shorter 1200 cap (DEC-072). Pinned by step-details-limits.test.ts and PR-18.
 */
export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 5000;

interface Suggestion {
  title: string;
  description: string;
}

export function StepDetails({
  listingId,
  categoryId,
  categoryPath,
  attributes,
  definitions = [],
  dealKeys = null,
  negotiable = false,
  period = null,
  photoIds,
  title,
  description,
  onChange,
  refusals,
  onMissing,
  assistOff = false,
  onAssistOff,
}: {
  listingId: string | null;
  categoryId: string | null;
  /** The chosen category's full path, already in the seller's language. */
  categoryPath: string;
  attributes: Record<string, unknown>;
  /** Step 12 — the leaf's definitions, to build the title from the answers. */
  definitions?: AttrDef[];
  /** Step 12 — the deal rows' keys: never part of a built title. */
  dealKeys?: string[] | null;
  /** Step 13 — the negotiable switch and the period, sent to the writing helper as facts. */
  negotiable?: boolean;
  period?: string | null;
  /** The first three stored photos, by id: the server reads and signs them (INC-588, D151). */
  photoIds: string[];
  title: string;
  description: string;
  onChange: (
    patch: { title?: string; description?: string; videoUrl?: string },
    immediate: boolean,
  ) => void;
  refusals: Refusal[];
  /** D193 — THE MIRROR: `["title"]` while the title is blank (the door's `required`, step 5). */
  onMissing?: (fields: string[]) => void;
  /**
   * D19 — writing help answered `featureOff` earlier in this wizard session: the button is not
   * drawn and the refusal line says why. Held by the wizard, as this step remounts per visit.
   */
  assistOff?: boolean;
  onAssistOff?: () => void;
}) {
  const { t, tv, language, entities } = useI18n();
  const scope = useCatalogScope();
  const titleBlank = title.trim() === "";
  // INC-1353 — reported inside the commit that draws the step, as Field does (field.tsx).
  useLayoutEffect(() => {
    onMissing?.(titleBlank ? ["title"] : []);
  }, [titleBlank, onMissing]);
  const [assisting, setAssisting] = useState(false);
  const [history, setHistory] = useState<Suggestion[]>([]);
  const [assistRefusal, setAssistRefusal] = useState<string | null>(null);
  const [triesLeft, setTriesLeft] = useState<number | null>(null);
  /**
   * INC-669 — THE DOOR'S COUNT BEFORE ANY TRY: with a listing, the route is asked
   * what is left (nothing spent) and the counter waits for the answer; a peek
   * that cannot say leaves the screen's own count, as before. Without a listing
   * there is no budget to read.
   */
  const [peeked, setPeeked] = useState(listingId === null);
  useEffect(() => {
    if (listingId === null) {
      setPeeked(true);
      return;
    }
    let cancelled = false;
    setPeeked(false);
    void peekAssist(listingId).then((left) => {
      if (cancelled) return;
      if (left !== null) setTriesLeft(left);
      setPeeked(true);
    });
    return () => {
      cancelled = true;
    };
  }, [listingId]);

  /** Step 12 — option labels for the ranked choice rows the title is built from. */
  const market =
    "market" in scope && (typeof scope.market === "string" || scope.market === null)
      ? scope.market
      : null;
  const attributesRef = useRef(attributes);
  attributesRef.current = attributes;
  const [titleOptions, setTitleOptions] = useState<Record<string, AttrOption[]>>({});
  const rankedChoices = useMemo(
    () =>
      definitions.filter(
        (def) =>
          def.cardRank !== null &&
          ["single_select", "select", "multi_select"].includes(def.attrType),
      ),
    [definitions],
  );
  useEffect(() => {
    let cancelled = false;
    void Promise.all(
      rankedChoices.map(
        async (def) =>
          [
            def.attrKey,
            await loadAttributeOptions(def.attributeId, {
              market,
              held: heldChoices(attributesRef.current[def.attrKey]),
            }),
          ] as const,
      ),
    ).then((entries) => {
      if (cancelled) return;
      // INC-1356 — a background title hint: a list that failed is left out (logged); buildTitle then
      // skips that row (no raw token). The step's own choices say their failure where they draw.
      const kept: [string, AttrOption[]][] = [];
      for (const [key, read] of entries) {
        if (read.ok) kept.push([key, read.options]);
        else console.error("[step-details] title choices read failed", key, read.failure.message);
      }
      setTitleOptions(Object.fromEntries(kept));
    });
    return () => {
      cancelled = true;
    };
  }, [rankedChoices, market]);
  const dealSet = useMemo(() => new Set(dealKeys ?? []), [dealKeys]);
  const built = useMemo(
    () =>
      buildTitle({
        definitions,
        answers: attributes,
        options: titleOptions,
        language,
        dealKeys: dealSet,
        yearSuffix: t("post.specs.yearEcSuffix"),
        tokens: scope,
        entities,
      }),
    [definitions, attributes, titleOptions, language, dealSet, t, scope, entities],
  );
  const [lastBuilt, setLastBuilt] = useState<string | null>(null);
  useEffect(() => {
    if (listingId === null) return;
    setLastBuilt(readSession(builtKey(listingId)));
  }, [listingId]);
  useEffect(() => {
    if (listingId === null || built === "") return;
    if (readSession(ownKey(listingId)) !== null) return;
    const last = readSession(builtKey(listingId));
    const builderHolds = title === "" || (last !== null && title === last);
    if (!builderHolds || built === title) return;
    writeSession(builtKey(listingId), built);
    setLastBuilt(built);
    onChange({ title: built }, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rebuilt only when the build changes
  }, [built, listingId]);
  const showBuiltCaption = lastBuilt !== null && title !== "" && title === lastBuilt;
  const sellerTyped = (value: string) => {
    if (listingId === null) return;
    if (value !== readSession(builtKey(listingId))) writeSession(ownKey(listingId), "1");
  };

  /**
   * U6-C1-R3a / STEP 8 — THE SAME RULES, ON BLUR. What the seller has written is
   * judged when they leave the field, in the door's own words (`required`,
   * `tooLong`), so nothing waits until Next to be told. The door still decides
   * (F3): a refusal it sends replaces whatever this screen saw.
   */
  const [local, setLocal] = useState<Refusal[]>([]);
  const seen = mergeRefusals(refusals, local);
  const note = (field: string, found: Refusal | null) =>
    setLocal((prev) => [
      ...prev.filter((entry) => entry.field !== field),
      ...(found ? [found] : []),
    ]);

  /** Step 5 — a phone number in the title or description is flagged as typed (the door decides). */
  const judgeContact = (field: "title" | "description", text: string) => {
    if (looksLikeContact(text)) note(field, { field, reason: "contactInText" });
    else if (local.some((entry) => entry.field === field && entry.reason === "contactInText"))
      note(field, null);
  };

  /** What a blur judges: the length rules first, then the phone rule, so leaving a box never hides it. */
  const onLeave = (field: "title" | "description", found: Refusal | null, text: string) =>
    note(field, found ?? (looksLikeContact(text) ? { field, reason: "contactInText" } : null));

  const titleRefusal = refusalFor(seen, "title");
  const descriptionRefusal = refusalFor(seen, "description");

  /** The door's own count when it gave one; otherwise what this screen has spent. */
  const left = triesLeft ?? Math.max(0, ASSIST_TRIES - history.length);
  const spent = left === 0;

  const assist = async () => {
    if (categoryId === null || assisting || spent) return;
    setAssisting(true);
    setAssistRefusal(null);
    const answer = await requestAssist({
      listingId,
      categoryId,
      categoryPath,
      attrs: attributes,
      negotiable,
      period,
      locale: language,
      photoIds: photoIds.slice(0, 3),
      title,
      description,
      previous: history,
    });
    setAssisting(false);

    const suggestedTitle = answer.payload["title"];
    const suggestedDescription = answer.payload["description"];
    const reportedLeft = answer.payload["triesLeft"];
    if (typeof reportedLeft === "number") setTriesLeft(reportedLeft);
    if (
      answer.ok &&
      typeof suggestedTitle === "string" &&
      typeof suggestedDescription === "string"
    ) {
      setHistory((prev) =>
        [...prev, { title: suggestedTitle, description: suggestedDescription }].slice(
          -ASSIST_TRIES,
        ),
      );
      if (typeof reportedLeft !== "number") setTriesLeft(null);
      return;
    }
    const reason = answer.refusals[0]?.reason ?? "providerUnavailable";
    setAssistRefusal(reason);
    if (reason === "featureOff") onAssistOff?.();
  };
  const assistHidden = assistOff || assistRefusal === "featureOff";
  const shownAssistRefusal = assistRefusal ?? (assistOff ? "featureOff" : null);

  return (
    <div className="space-y-5" data-testid="post-details">
      <p className="text-sm text-muted-foreground">{t("post.details.why")}</p>

      <Field
        id="post-title"
        label={t("post.details.titleLabel")}
        required
        refusal={titleRefusal}
        hint={
          <>
            {showBuiltCaption && (
              <p className="text-xs text-muted-foreground" data-testid="post-title-built">
                {t("post.details.titleBuilt")}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {tv("post.details.count", { count: title.length, max: TITLE_MAX })}
            </p>
          </>
        }
      >
        <input
          id="post-title"
          data-testid="post-title"
          className={controlClass(titleRefusal !== null, title.trim() === "")}
          value={title}
          maxLength={TITLE_MAX}
          placeholder={t("post.details.titlePlaceholder")}
          onBlur={(event) =>
            onLeave(
              "title",
              checkText("title", event.target.value, { required: true, max: TITLE_MAX }),
              event.target.value,
            )
          }
          onChange={(event) => {
            judgeContact("title", event.target.value);
            onChange({ title: event.target.value }, false);
          }}
        />
      </Field>

      <Field
        id="post-description"
        label={t("post.details.descriptionLabel")}
        required
        refusal={descriptionRefusal}
        hint={
          <p className="text-xs text-muted-foreground">
            {tv("post.details.count", { count: description.length, max: DESCRIPTION_MAX })}
          </p>
        }
      >
        <textarea
          id="post-description"
          data-testid="post-description"
          rows={6}
          className={controlClass(descriptionRefusal !== null, description.trim() === "")}
          value={description}
          maxLength={DESCRIPTION_MAX}
          placeholder={t("post.details.descriptionPlaceholder")}
          onBlur={(event) =>
            onLeave(
              "description",
              checkText("description", event.target.value, {
                required: true,
                max: DESCRIPTION_MAX,
              }),
              event.target.value,
            )
          }
          onChange={(event) => {
            judgeContact("description", event.target.value);
            onChange({ description: event.target.value }, false);
          }}
        />
      </Field>

      {/* U6-C1-R3a / STEP 7 — THE SUGGESTIONS COME FIRST. They belong beside the
          words they are about, between the description and the button that asks
          for another one: the seller reads, uses or ignores, and only then asks
          again. The button below them carries the sparkle that marks machine help
          everywhere else in the product. */}
      {history.length > 0 && (
        <div className="space-y-3" data-testid="post-assist-history">
          <p className="text-sm font-medium text-foreground">{t("post.assist.historyLabel")}</p>
          {history.map((entry, index) => (
            <div
              key={`${index}-${entry.title}`}
              className="space-y-2 rounded-md border border-input p-3"
              data-testid="post-assist-suggestion"
              data-index={index}
            >
              <p className="text-xs text-muted-foreground">
                {tv("post.assist.suggestionNumber", { number: index + 1 })}
              </p>
              <p
                className="text-sm font-medium text-foreground"
                data-testid="post-assist-suggestion-title"
              >
                {entry.title}
              </p>
              <p
                className="text-sm text-muted-foreground"
                data-testid="post-assist-suggestion-description"
              >
                {entry.description}
              </p>
              <Button
                bare
                type="button"
                data-testid="post-assist-use"
                data-index={index}
                className={
                  "inline-flex min-h-11 items-center rounded-md border border-input px-4 " +
                  "text-sm font-medium text-foreground hover:bg-muted"
                }
                onClick={() =>
                  onChange({ title: entry.title, description: entry.description }, true)
                }
              >
                {t("post.assist.use")}
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2">
        {assistHidden ? null : (
          <Button
            bare
            type="button"
            data-testid="post-assist"
            data-state={assisting ? "working" : history.length > 0 ? "done" : "idle"}
            disabled={assisting || categoryId === null || spent}
            className={
              "inline-flex min-h-11 items-center gap-2 rounded-md border border-input px-4 text-sm " +
              "font-medium text-foreground hover:bg-muted disabled:opacity-60"
            }
            onClick={() => void assist()}
          >
            <Sparkles
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
              data-testid="post-assist-icon"
            />
            <span>
              {assisting
                ? t("post.assist.working")
                : history.length === 0
                  ? t("post.assist.action")
                  : t("post.assist.again")}
            </span>
          </Button>
        )}
        <p className="text-xs text-muted-foreground">{t("post.assist.hint")}</p>
        {history.length > 0 && (
          <p className="text-xs text-foreground" data-testid="post-assist-done">
            {t("post.assist.done")}
          </p>
        )}
        {peeked && (
          <p
            className="text-xs text-muted-foreground"
            data-testid="post-assist-tries"
            data-left={left}
          >
            {spent
              ? tv("post.assist.exhausted", { count: ASSIST_TRIES })
              : tv("post.assist.triesLeft", { left, max: ASSIST_TRIES })}
          </p>
        )}
        {shownAssistRefusal !== null && (
          <p className="text-sm text-destructive" data-testid="post-assist-refusal">
            {t(draftRefusalKey(shownAssistRefusal))}
          </p>
        )}
      </div>
    </div>
  );
}

export default StepDetails;
