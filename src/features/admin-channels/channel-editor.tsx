import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { flattenTree } from "@/features/admin-monetisation/price-forms";
import { useI18n } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";

import { CHANNEL_NAME } from "./channel-words";
import type { SiteChannel, SiteChannelInput } from "./channels-service";
import { useChannelNames, usePlaceNames } from "./use-channel-names";

/**
 * lovable-lx6 (item 6) — A CHANNEL'S EDITOR, new or changed (`services:manage`): its name as the
 * provider has it, without "@"; its market; one category or "All"; one place of that market or
 * "The whole market"; and the language of its posts. A new channel is saved OFF: it is checked,
 * then switched on from its row. A changed channel keeps whether it is on, and every stored field:
 * a category, a place or a language the lists no longer hold is offered as it came and sent back.
 * Another market's places are not this market's: choosing a market clears the place. The name's
 * shape is said before any call; the door's refusal stands above the buttons and the typed words stay.
 */
export function ChannelEditor({
  channel,
  markets,
  languages,
  busy,
  refusal,
  onCancel,
  onSave,
}: {
  /** The channel as it stands, or null for a new one. */
  channel: SiteChannel | null;
  /** The site's markets and languages, by code. */
  markets: readonly string[];
  languages: readonly string[];
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onSave: (input: SiteChannelInput) => void;
}) {
  const { t } = useI18n();
  const languageName = useLanguageName();
  const { marketName, categoryName, tree } = useChannelNames();
  const id = useId();
  const [name, setName] = useState(channel?.name ?? "");
  const [country, setCountry] = useState(channel?.country ?? markets[0] ?? "");
  const [category, setCategory] = useState(channel?.category ?? "");
  const [place, setPlace] = useState(channel?.place ?? "");
  const [language, setLanguage] = useState(channel?.language ?? languages[0] ?? "");
  const [tried, setTried] = useState(false);
  const { places, placeName } = usePlaceNames(country === "" ? null : country);

  const typed = name.trim();
  const badName = !CHANNEL_NAME.test(typed);
  const categories = flattenTree(tree);
  // What the stored row names and the lists lack stays offered, as it came.
  const marketCodes = markets.includes(country) || country === "" ? markets : [...markets, country];
  const languageCodes =
    languages.includes(language) || language === "" ? languages : [...languages, language];
  const knownCategory = category === "" || categories.some(({ node }) => node.id === category);
  const knownPlace = place === "" || places.some((node) => node.id === place);

  const save = () => {
    setTried(true);
    if (badName || country === "" || language === "") return;
    onSave({
      id: channel?.id ?? null,
      name: typed,
      country,
      category: category === "" ? null : category,
      place: place === "" ? null : place,
      language,
      on: channel?.on ?? false,
    });
  };

  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !busy) onCancel();
      }}
    >
      <AlertDialogContent data-testid="channel-editor" bands size="narrow">
        <PanelHeader>
          <AlertDialogTitle>
            {t(channel === null ? "admin.channels.new" : "admin.channels.change")}
          </AlertDialogTitle>
          <AlertDialogDescription>{t("admin.section.siteChannels.body")}</AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          <div className="min-w-0 space-y-3">
            <Field
              id={`${id}-name`}
              field="name"
              label={t("admin.channels.col.name")}
              required
              hint={<p className="text-sm text-muted-foreground">{t("admin.channels.nameHelp")}</p>}
              refusal={tried && badName ? { field: "name", reason: "badName" } : null}
              family={{ words: { badName: "admin.channels.error.name" } }}
              refusalTestId="channel-name-refusal"
            >
              {(control) => (
                <Input
                  {...control}
                  data-testid="channel-name"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={name}
                  disabled={busy}
                  onChange={(event) => setName(event.target.value)}
                />
              )}
            </Field>
            <Field
              id={`${id}-market`}
              field="market"
              label={t("admin.channels.col.market")}
              required
              marked={false}
              refusal={null}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="channel-market"
                  className="w-full"
                  value={country}
                  disabled={busy}
                  onChange={(event) => {
                    setCountry(event.target.value);
                    // A place belongs to one market.
                    setPlace("");
                  }}
                >
                  {marketCodes.map((code) => (
                    <option key={code} value={code}>
                      {marketName(code)}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
            <Field
              id={`${id}-category`}
              field="category"
              label={t("admin.channels.col.category")}
              required={false}
              refusal={null}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="channel-category"
                  className="w-full"
                  value={category}
                  disabled={busy}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  <option value="">{t("admin.channels.allCategories")}</option>
                  {knownCategory ? null : <option value={category}>{category}</option>}
                  {categories.map(({ node, depth }) => (
                    <option key={node.id} value={node.id}>
                      {`${"\u00a0\u00a0".repeat(depth)}${categoryName(node.id)}`}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
            <Field
              id={`${id}-place`}
              field="place"
              label={t("admin.channels.col.place")}
              required={false}
              refusal={null}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="channel-place"
                  className="w-full"
                  value={place}
                  disabled={busy}
                  onChange={(event) => setPlace(event.target.value)}
                >
                  <option value="">{t("admin.channels.wholeMarket")}</option>
                  {knownPlace ? null : <option value={place}>{place}</option>}
                  {places
                    .filter((node) => node.parentId !== null)
                    .map((node) => (
                      <option key={node.id} value={node.id}>
                        {placeName(node.id)}
                      </option>
                    ))}
                </NativeSelect>
              )}
            </Field>
            <Field
              id={`${id}-language`}
              field="language"
              label={t("admin.channels.col.language")}
              required
              marked={false}
              refusal={null}
            >
              {(control) => (
                <NativeSelect
                  {...control}
                  data-testid="channel-language"
                  className="w-full"
                  value={language}
                  disabled={busy}
                  onChange={(event) => setLanguage(event.target.value)}
                >
                  {languageCodes.map((code) => (
                    <option key={code} value={code}>
                      {languageName(code)}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
            <ActionMessage tone="error" testid="channel-problem" text={refusal} />
          </div>
        </PanelBody>
        <PanelFooter>
          <AlertDialogCancel disabled={busy} data-testid="channel-cancel">
            {t("common.cancel")}
          </AlertDialogCancel>
          <Button
            type="button"
            className="min-h-11"
            data-testid="channel-save"
            disabled={busy}
            onClick={save}
          >
            {t("common.save")}
          </Button>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default ChannelEditor;
