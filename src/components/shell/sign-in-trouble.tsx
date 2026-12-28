import { Link } from "@tanstack/react-router";

import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

/**
 * lovable-lx8 (DEC-747) — THE LAST LINE OF EVERY SIGN-IN SCREEN: "Trouble signing in?" and the link
 * Help, which opens /help, where Contact us can be reached without an account. The sign-in,
 * create-account and forgot-password views and the reset page draw it; its words are in the base
 * layer, since those pages declare no other.
 */
export function SignInTrouble({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <p
      data-testid="auth-trouble"
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-2 text-sm text-muted-foreground",
        className,
      )}
    >
      <span>{t("auth.trouble")}</span>
      <Link
        to="/help"
        data-testid="auth-trouble-help"
        className="inline-flex min-h-11 items-center rounded-md px-2 font-medium text-primary underline underline-offset-4"
      >
        {t("nav.help")}
      </Link>
    </p>
  );
}

export default SignInTrouble;
