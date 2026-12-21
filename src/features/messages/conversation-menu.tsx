import { Archive, ArchiveRestore, Ban, CircleSlash, EllipsisVertical, Flag } from "lucide-react";
import { useState, type ReactNode } from "react";

import { ActionRow, PanelBody, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButtonBare } from "@/components/ui/icon-button";
import { OPEN_CONTROL } from "@/components/shell/menu-row";
import { useI18n, type MessageKey } from "@/i18n";

export type MenuAction = "archive" | "unarchive" | "report" | "block" | "end";

const WORDS: Readonly<Record<MenuAction, { label: MessageKey; icon: ReactNode }>> = {
  archive: { label: "messages.menu.archive", icon: <Archive /> },
  unarchive: { label: "messages.menu.unarchive", icon: <ArchiveRestore /> },
  report: { label: "messages.menu.report", icon: <Flag /> },
  block: { label: "messages.menu.block", icon: <Ban /> },
  end: { label: "messages.menu.end", icon: <CircleSlash /> },
};

/**
 * LX1 part 3 — THE CONVERSATION'S MENU, "Conversation options", at the end of its head, the same
 * for both panels. The view decides which actions a conversation offers; the menu only draws them:
 * a sheet on a phone, a menu from 768 px. The menu is not modal (INC-539): an action usually opens
 * a dialog, and only the dialog locks the page.
 */
export function ConversationMenu({
  actions,
  phone,
  onAction,
}: {
  actions: readonly MenuAction[];
  phone: boolean;
  onAction: (action: MenuAction) => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  if (actions.length === 0) return null;
  const label = t("messages.menu.open");
  const trigger = (
    <IconButtonBare
      data-testid="conversation-menu-open"
      className={OPEN_CONTROL}
      size="touch"
      label={label}
      icon={<EllipsisVertical />}
    />
  );
  if (phone)
    return (
      <>
        <IconButtonBare
          data-testid="conversation-menu-open"
          className={OPEN_CONTROL}
          size="touch"
          label={label}
          icon={<EllipsisVertical />}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        />
        <Dialog open={open} onOpenChange={setOpen}>
          {open ? (
            <DialogContent bands phone="sheet" data-testid="conversation-menu-sheet">
              <PanelHeader>
                <DialogTitle>{label}</DialogTitle>
                <DialogDescription>{t("messages.menu.description")}</DialogDescription>
              </PanelHeader>
              <PanelBody end>
                <div className="flex min-w-0 flex-col gap-1">
                  {actions.map((action) => (
                    <ActionRow
                      key={action}
                      icon={WORDS[action].icon}
                      data-testid={`conversation-menu-${action}`}
                      onClick={() => {
                        setOpen(false);
                        onAction(action);
                      }}
                    >
                      {t(WORDS[action].label)}
                    </ActionRow>
                  ))}
                </div>
              </PanelBody>
            </DialogContent>
          ) : null}
        </Dialog>
      </>
    );
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        data-testid="conversation-menu"
        className="data-[state=closed]:animate-none!"
      >
        {actions.map((action) => (
          <DropdownMenuItem
            key={action}
            data-testid={`conversation-menu-${action}`}
            onSelect={() => onAction(action)}
          >
            <DropdownMenuIcon>{WORDS[action].icon}</DropdownMenuIcon>
            <span>{t(WORDS[action].label)}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ConversationMenu;
