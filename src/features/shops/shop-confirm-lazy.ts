import { resilientLazy } from "@/lib/resilient-lazy";
export const LazyShopConfirm = resilientLazy(
  () => import("./shop-confirm").then((module) => module.ShopConfirm),
  "shop confirmation",
  () => null,
);
