import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

/**
 * lovable-lset11 (INC-1818, INC-1819) — THE ONE SAFETY NOTE: the gold-edged box that tells a person
 * what to watch for, where the thing it warns about is done (a talk with a stranger, a person added
 * to a shop, a code given away). Plain sentences, one a line; a control may follow them.
 */
export function SafetyNote({
  testid,
  lines,
  children,
}: {
  testid: string;
  lines: readonly string[];
  children?: ReactNode;
}) {
  return (
    <aside
      data-testid={testid}
      className="flex gap-3 rounded-md border-s-4 border-s-gold bg-muted p-3 text-sm text-foreground"
    >
      <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 space-y-1">
        <ul className="min-w-0 space-y-1">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        {children}
      </div>
    </aside>
  );
}

export default SafetyNote;
