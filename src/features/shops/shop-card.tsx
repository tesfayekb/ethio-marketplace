import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Suspense, useRef, useState } from "react";
import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { RowActions } from "@/components/shell/row-actions";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n, type MessageKey } from "@/i18n";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { ShopOwnerPart } from "./shop-owner-part";
import { LazyShopConfirm } from "./shop-confirm-lazy";
import { ShopFailure } from "./shop-failure";
import {
  SHOPS_KEY,
  readShopMembers,
  setShopMemberRole,
  removeShopMember,
  setShopState,
  leaveShop,
  type Shop,
  type ShopMember,
} from "./shops-service";
import {
  SHOP_OWNER,
  SHOP_MANAGER,
  SHOP_AGENT,
  SHOP_OPEN,
  SHOP_SUSPENDED,
  SHOP_MEMBERS_RIGHT,
  SHOP_MESSAGES_RIGHT,
  SHOP_ROLES,
  SHOP_STATES,
  shopWord,
} from "./shop-values";
type Confirm = { title: MessageKey; body: MessageKey; run: () => Promise<unknown>; name?: string };
export function ShopCard({ shop }: { shop: Shop }) {
  const { t } = useI18n(),
    client = useQueryClient();
  const members = useQuery({
    queryKey: [...SHOPS_KEY, shop.id, "members"],
    queryFn: () => readShopMembers(shop.id),
    retry: false,
  });
  const [confirm, setConfirm] = useState<Confirm | null>(null),
    [busy, setBusy] = useState(false),
    [failure, setFailure] = useState<unknown>(undefined),
    [failureName, setFailureName] = useState<string | undefined>(undefined);
  const owner = shop.role === SHOP_OWNER && shop.rights.includes(SHOP_MEMBERS_RIGHT);
  const reread = () => {
    setFailure(undefined);
    void refreshAfterWrite(client, { queryKey: SHOPS_KEY });
  };
  // the act a door last refused: the second step's part does it again (ShopFailure's `again`)
  const refused = useRef<(() => void) | null>(null);
  const run = async (act: () => Promise<unknown>, close: boolean, name?: string) => {
    if (busy) return;
    refused.current = () => void run(act, close, name);
    setBusy(true);
    setFailure(undefined);
    setFailureName(name);
    try {
      await act();
      if (close) setConfirm(null);
      reread();
    } catch (error) {
      setFailure(error);
    } finally {
      setBusy(false);
    }
  };
  const ask = (next: Confirm) => {
    setFailure(undefined);
    setConfirm(next);
  };
  const remove = (row: ShopMember) =>
    ask({
      title: "shop.people.remove",
      body: "shop.people.removeBody",
      run: () => removeShopMember(shop.id, row.member),
      name: row.name ?? t("shop.person.left"),
    });
  return (
    <Section title={shop.name ?? t("shop.title")} testid="shop-card">
      <div className="mt-3 space-y-4">
        <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
          <span data-testid="shop-state">{shopWord(SHOP_STATES, shop.state, t)}</span>
          <span aria-hidden="true">·</span>
          <span data-testid="shop-my-role">{shopWord(SHOP_ROLES, shop.role, t)}</span>
        </p>
        {shop.state === SHOP_SUSPENDED ? <p>{t("shop.state.suspendedBody")}</p> : null}
        {shop.rights.includes(SHOP_MESSAGES_RIGHT) ? (
          <Link
            to="/my-listings/messages"
            search={{ shop: shop.id }}
            data-testid="shop-messages"
            className="inline-flex min-h-11 items-center text-primary underline"
          >
            {t("shop.messages.open")}
          </Link>
        ) : null}
        <h3 className="font-semibold">{t("shop.people.title")}</h3>
        {members.isPending ? (
          <LoadingState label={t("common.loading")} testid="shop-members-loading" />
        ) : members.error ? (
          <FailureNotice
            error={members.error}
            onRetry={() => void members.refetch()}
            testid="shop-members-failed"
          />
        ) : (
          <ul className="space-y-2">
            {members.data.map((row) => (
              <li
                key={row.member}
                data-testid="shop-member"
                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2"
              >
                <div className="min-w-0">
                  <p className="break-words">
                    {row.name ?? t("shop.person.left")} {row.me ? t("shop.people.you") : null}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {shopWord(SHOP_ROLES, row.role, t)}
                  </p>
                </div>
                {owner && row.role !== SHOP_OWNER && !row.me ? (
                  <RowActions
                    testid={`shop-person-${row.member}`}
                    name={row.name ?? t("shop.person.left")}
                    more={[
                      {
                        key: "role",
                        label: t(
                          row.role === SHOP_MANAGER
                            ? "shop.people.makeAgent"
                            : "shop.people.makeManager",
                        ),
                        disabled: busy,
                        onSelect: () => {
                          setFailure(undefined);
                          void run(
                            () =>
                              setShopMemberRole(
                                shop.id,
                                row.member,
                                row.role === SHOP_MANAGER ? SHOP_AGENT : SHOP_MANAGER,
                              ),
                            false,
                            row.name ?? t("shop.person.left"),
                          );
                        },
                      },
                      {
                        key: "remove",
                        label: t("shop.people.remove"),
                        tone: "danger",
                        disabled: busy,
                        onSelect: () => remove(row),
                      },
                    ]}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {failure === undefined || confirm !== null ? null : (
          <ShopFailure
            failure={failure}
            onRetry={reread}
            again={() => refused.current?.()}
            name={failureName}
          />
        )}
        {owner ? (
          <ShopOwnerPart shop={shop.id} onChanged={reread}>
            {shop.state === SHOP_SUSPENDED ? null : (
              <Button
                variant="outline"
                size="touch"
                data-testid="shop-state-change"
                disabled={busy}
                onClick={() =>
                  shop.state === SHOP_OPEN
                    ? ask({
                        title: "shop.close",
                        body: "shop.closeBody",
                        run: () => setShopState(shop.id, false),
                      })
                    : void run(() => setShopState(shop.id, true), false)
                }
              >
                {t(shop.state === SHOP_OPEN ? "shop.close" : "shop.reopen")}
              </Button>
            )}
          </ShopOwnerPart>
        ) : shop.role !== SHOP_OWNER ? (
          <Button
            variant="outline"
            size="touch"
            data-testid="shop-leave"
            disabled={busy}
            onClick={() =>
              ask({ title: "shop.leave", body: "shop.leaveBody", run: () => leaveShop(shop.id) })
            }
          >
            {t("shop.leave")}
          </Button>
        ) : null}
      </div>
      {confirm === null ? null : (
        <Suspense fallback={null}>
          <LazyShopConfirm
            title={confirm.title}
            body={confirm.body}
            busy={busy}
            failure={failure}
            name={confirm.name}
            onCancel={() => setConfirm(null)}
            onConfirm={() => void run(confirm.run, true)}
          />
        </Suspense>
      )}
    </Section>
  );
}
