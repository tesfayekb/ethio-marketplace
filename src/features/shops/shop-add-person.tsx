import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { certifyRefusal } from "@/features/legal/certify-refusal";
import { useI18n } from "@/i18n";
import { refusalCode } from "@/lib/refusal";
import { addShopMember, previewShopMember } from "./shops-service";
import { SHOP_AGENT, SHOP_MANAGER } from "./shop-values";
import { SHOP_REFUSALS } from "./shop-refusals";
import { ShopFailure } from "./shop-failure";
export function ShopAddPerson({ shop, onChanged }: { shop: string; onChanged: () => void }) {
  const { t, tv } = useI18n(),
    navigate = useNavigate(),
    gate = useFormGate();
  const [code, setCode] = useState(""),
    [role, setRole] = useState<string>(SHOP_AGENT),
    [preview, setPreview] = useState<{ name: string | null } | null>(null),
    [busy, setBusy] = useState(false),
    [failure, setFailure] = useState<unknown>(undefined);
  const run = async (add: boolean) => {
    if (busy || !gate.try()) return;
    setBusy(true);
    setFailure(undefined);
    try {
      if (add && preview !== null) {
        await addShopMember(shop, code, role);
        setCode("");
        setPreview(null);
        onChanged();
      } else setPreview({ name: await previewShopMember(shop, code) });
    } catch (error) {
      if (!certifyRefusal(refusalCode(error) ?? "", navigate)) setFailure(error);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      noValidate
      data-testid="shop-add-person"
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        void run(preview !== null);
      }}
    >
      <Field
        id="shop-person-code"
        field="code"
        label={t("shop.people.code")}
        required
        gate={gate}
        blank={code.trim() === ""}
        refusal={gate.marks.find((mark) => mark.field === "code") ?? null}
        family={SHOP_REFUSALS}
      >
        {(control) => (
          <Input
            {...control}
            value={code}
            data-testid="shop-person-code"
            autoComplete="off"
            disabled={busy}
            onChange={(event) => {
              setCode(event.target.value);
              setPreview(null);
              setFailure(undefined);
            }}
          />
        )}
      </Field>
      {preview === null ? null : (
        <>
          <div data-testid="shop-person-preview" className="space-y-1">
            <p className="font-medium">
              {tv("shop.people.preview", { name: preview.name ?? t("shop.person.left") })}
            </p>
            <p>{tv("shop.people.sure", { name: preview.name ?? t("shop.person.left") })}</p>
          </div>
          <Field
            id="shop-person-role"
            label={t("shop.people.role")}
            required
            marked={false}
            refusal={null}
          >
            {(control) => (
              <NativeSelect
                {...control}
                data-testid="shop-person-role"
                value={role}
                disabled={busy}
                onChange={(event) => setRole(event.target.value)}
              >
                <option value={SHOP_AGENT}>{t("shop.people.agentHint")}</option>
                <option value={SHOP_MANAGER}>{t("shop.people.managerHint")}</option>
              </NativeSelect>
            )}
          </Field>
        </>
      )}
      {failure === undefined ? null : (
        <ShopFailure
          failure={failure}
          name={preview?.name ?? undefined}
          onRetry={() => void run(preview !== null)}
          testid="shop-person-failed"
        />
      )}
      <Button size="touch" type="submit" disabled={busy} data-testid="shop-person-submit">
        {t(preview === null ? "shop.people.check" : "shop.people.addAction")}
      </Button>
    </form>
  );
}
