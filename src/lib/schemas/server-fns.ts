import { z } from "zod";
import { SCRATCH_KIND } from "@/features/legal/legal-kinds";

/** INC-863: server reads use createServerFn().validator(<schema>). */
export const NoInputSchema = z.undefined();
export const AdPageInputSchema = z.object({ slug: z.string().min(1) }).strict();
/** L5K — the address's own list; the server reads the public ids out of it, four at most. */
export const CompareInputSchema = z.object({ ads: z.string().max(200) }).strict();
export const SellerPageInputSchema = z.object({ name: z.string() }).strict();
export const LegalScratchInputSchema = z
  .object({ kind: z.string().regex(SCRATCH_KIND), countries: z.array(z.string()).max(5) })
  .strict();
