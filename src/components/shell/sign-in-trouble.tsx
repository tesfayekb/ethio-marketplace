import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

import { HelpLink } from "./help-link";

/**
 * lovable-lx8 (DEC-747); lovable-lx9 — THE LAST LINE OF EVERY SIGN-IN SCREEN: its question and the
 * link Help, which opens the Help answer that fits (help-link.tsx): "I can't sign in", or, on the
 * screen that waits for the confirmation mail (`waiting`), the one about a mail that did not
 * arrive. Contact us stands under each answer and needs no account. The sign-in, create-account,
 * forgot-password and check-your-e-mail views and the reset page draw it; its words are in the
 * base layer, since those pages declare no other.
 */
export function SignInTrouble({
  className,
  waiting = false,
}: {
  className?: string;
  waiting?: boolean;
}) {
  const { t } = useI18n();
  return (
    <p
      data-testid="auth-trouble"
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-2 text-sm text-muted-foreground",
        className,
      )}
    >
      <span>{t(waiting ? "auth.mailTrouble" : "auth.trouble")}</span>
      <HelpLink place={waiting ? "mail" : "signIn"} testid="auth-trouble-help" className="px-2">
        {t("nav.help")}
      </HelpLink>
    </p>
  );
}

export default SignInTrouble;
