import type { NoticePanel, PanelId } from "@/config/panels.types";

/**
 * Stage 3 (LS3A, DEC-659) — THE ONE MAP from a panel of the shell to the word the notice doors
 * know it by. Marketplace holds no notice; My listings is the doors' `selling`. Plain data: the
 * shell reads it on every page, so it imports no door and no service.
 */
export function noticePanelOf(panel: PanelId): NoticePanel | null {
  switch (panel) {
    case "my-listings":
      return "selling";
    case "account":
      return "account";
    case "admin":
      return "admin";
    default:
      return null;
  }
}

/** The shell's panel a notice panel is: the doors' `selling` is My listings. */
export function panelOfNotices(panel: NoticePanel): PanelId {
  return panel === "selling" ? "my-listings" : panel;
}
