import { useShell } from "@/components/shell-context";
import { navMarkWords } from "@/components/shell/admin-nav-layer";
import { FailedMark } from "@/components/shell/failed-mark";
import { useI18n } from "@/i18n";

import { useNavAlerts } from "./nav-alerts";

/**
 * L5 part 2 (INC-1407, ruling 3 decision 1) — the ☰'s marks below 768, where the menu is closed:
 * the grey marker when any mark's read failed, otherwise the red dot when any is raised; their
 * words (the one reader's, `navMarkWords`; INC-1598: the closed menu's button keeps the mark alone
 * and the opened menu's row draws the words) a visually hidden line the ☰ names by
 * `aria-describedby` (its own name stays). Drawn only
 * while the admin navigation layer is in, from the layer's own `useNavAlerts` (the rail's read).
 * It rides the layer's chunk, so no public page downloads it (the shell draws `layer.MenuMarks`).
 */
export function MenuButtonMarks({ id }: { id: string }) {
  const { t } = useI18n();
  const { auth } = useShell();
  const marks = [...useNavAlerts(true, auth.permissions)];
  const failed = marks.flatMap(([, mark]) => (mark.state === "raised" ? [] : [mark]))[0];
  const raised = marks.filter(([, mark]) => mark.state === "raised").map(([alert]) => alert);
  const words =
    failed !== undefined
      ? t(navMarkWords({ state: "failed" }))
      : raised.map((alert) => t(navMarkWords({ state: "raised", alert }))).join(", ");
  return (
    <>
      {failed !== undefined ? (
        <FailedMark
          testId="menu-alert-failed"
          reason={failed.reason}
          diagnostic={failed.diagnostic}
        />
      ) : raised.length > 0 ? (
        <span
          aria-hidden="true"
          data-testid="menu-alert"
          className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive"
        />
      ) : null}
      <span id={id} className="sr-only">
        {words}
      </span>
    </>
  );
}
