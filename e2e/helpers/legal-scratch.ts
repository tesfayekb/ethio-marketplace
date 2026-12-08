import {
  deleteLegalVersions as deleteVersionsOf,
  destroyLegalChain as destroyChainOf,
  destroyLegalKind as destroyKindOf,
  seedLegalDocument as seedDocumentOf,
  seedLegalVersion as seedVersionOf,
  type LegalVersionSeed,
} from "./legal-chain";
import { adminClient } from "./users";

/**
 * CURSOR BUNDLE 8c-2a, PART C (INC-1334, G41) — THE SCRATCH LEGAL CHAIN, THE SPECS' BINDING (J1, J3).
 * Cursor stage 2 B4, ruling 2 (DEC-596): the chain's every write lives in the one pure home,
 * `e2e/helpers/legal-chain.ts`, which takes its caller's client; this file binds the service client
 * (`adminClient()`) to it for the specs and writes no table itself. Every name and signature the specs
 * call is as it was:
 *
 *   seedLegalDocument / seedLegalVersion  the service client's direct writes (J3);
 *   destroyLegalKind / destroyLegalChain  the throwing removals, each delete naming its phase;
 *   deleteLegalVersions                   the bare delete of scratch versions, answered as the
 *                                         client answers it (a door test's subject, LG-3).
 *
 * J1: every seed and every removal refuses a kind without the scratch prefix, and the shard-1 setup's
 * sweep (e2e/global-setup.ts) removes a dead run's documents through `destroyLegalChain`.
 * scripts/conformance/e2e-helpers.test.ts CF-HELPERS-14 holds every other file off these tables.
 */

export { scratchLegalKind, type LegalVersionSeed } from "./legal-chain";

export function seedLegalDocument(
  scope: string,
  kind: string,
  countryCode: string | null,
): Promise<string> {
  return seedDocumentOf(adminClient(), scope, kind, countryCode);
}

export function seedLegalVersion(
  scope: string,
  row: LegalVersionSeed,
): Promise<{ id: string; label: string }> {
  return seedVersionOf(adminClient(), scope, row);
}

export function deleteLegalVersions(scope: string, versionIds: string[]) {
  return deleteVersionsOf(adminClient(), scope, versionIds);
}

export function destroyLegalChain(
  scope: string,
  ids: { documentIds?: string[]; versionIds?: string[] },
): Promise<void> {
  return destroyChainOf(adminClient(), scope, ids);
}

export function destroyLegalKind(scope: string, kind: string): Promise<void> {
  return destroyKindOf(adminClient(), scope, kind);
}
