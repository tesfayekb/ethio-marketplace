import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { HELP_PLACES, type HelpPlace } from "@/lib/help-places";

/**
 * lovable-lx9 — A LINK TO THE ONE HELP ANSWER THAT FITS THIS SCREEN (src/lib/help-places.ts): Help
 * opens with that answer open, marked and in view. Help is public, so the link shows nothing of
 * the reader; a page an answer's own button opens still asks to sign in when it needs an account.
 */
export function HelpLink({
  place,
  testid,
  className,
  children,
}: {
  place: HelpPlace;
  testid: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Button asChild variant="link" size="touch" className={className}>
      <Link to="/help" search={{ question: HELP_PLACES[place] }} data-testid={testid}>
        {children}
      </Link>
    </Button>
  );
}

export default HelpLink;
