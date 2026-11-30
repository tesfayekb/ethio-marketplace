import { useEffect } from "react";

import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { listenForInstallOffer, promptInstall, useInstallOffer } from "@/lib/install-offer";

/**
 * REQ-039 (Lovable L7) — THE ONE INSTALL CONTROL, the settings page's "App" part. Drawn only when
 * there is something to say: the browser offers installation (Install, which shows the
 * browser's own prompt), an in-app browser (open the page in Chrome), or an iPhone (Share, then
 * Add to Home Screen). Installed, or nothing offered: nothing drawn.
 */
export function InstallControl() {
  const { t } = useI18n();
  const offer = useInstallOffer();
  useEffect(() => {
    listenForInstallOffer(window);
  }, []);
  if (offer === "installed" || offer === "none") return null;
  return (
    <Section testid="settings-app">
      {offer === "offer" ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{t("settings.app.install.help")}</p>
          <Button
            type="button"
            className="min-h-11 w-full"
            data-testid="settings-app-install"
            onClick={() => {
              void promptInstall();
            }}
          >
            {t("settings.app.install.action")}
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground" data-testid={`settings-app-${offer}`}>
          {t(offer === "inApp" ? "settings.app.inApp.hint" : "settings.app.ios.hint")}
        </p>
      )}
    </Section>
  );
}
