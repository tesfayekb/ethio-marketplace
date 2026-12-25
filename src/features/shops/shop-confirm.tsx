import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PanelHeader, PanelBody, PanelFooter } from "@/components/ui/dialog-parts-facade";
import { useI18n, type MessageKey } from "@/i18n";
import { ShopFailure } from "./shop-failure";
export function ShopConfirm({
  title,
  body,
  busy,
  failure,
  onCancel,
  onConfirm,
  name,
}: {
  title: MessageKey;
  body: MessageKey;
  busy: boolean;
  failure: unknown;
  onCancel: () => void;
  onConfirm: () => void;
  name?: string;
}) {
  const { t } = useI18n();
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onCancel();
      }}
    >
      <DialogContent bands size="narrow" data-testid="shop-confirm">
        <PanelHeader tone="confirm">
          <DialogTitle>{t(title)}</DialogTitle>
          <DialogDescription>{t(body)}</DialogDescription>
        </PanelHeader>
        <PanelBody end>
          {failure === undefined ? null : (
            <ShopFailure
              failure={failure}
              onRetry={onConfirm}
              name={name}
              testid="shop-confirm-failed"
            />
          )}
        </PanelBody>
        <PanelFooter>
          <Button
            variant="outline"
            size="touch"
            disabled={busy}
            onClick={onCancel}
            data-testid="shop-confirm-cancel"
          >
            {t("common.cancel")}
          </Button>
          <Button size="touch" disabled={busy} onClick={onConfirm} data-testid="shop-confirm-yes">
            {t(title)}
          </Button>
        </PanelFooter>
      </DialogContent>
    </Dialog>
  );
}
