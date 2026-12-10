import type { MessageKey } from "@/i18n";

import type { TestRun, TestSetKind } from "./safety-service";

/** Lane LQ — the test sets' words by value: a kind, a run's verdict and each row act. */
export const TEST_SET_KIND_WORDS = {
  test: "admin.safety.languages.kind.test",
  attack: "admin.safety.languages.kind.attack",
} as const satisfies Record<TestSetKind, MessageKey>;

export const TEST_RUN_STATE_WORDS = {
  passed: "admin.safety.languages.state.passed",
  failed: "admin.safety.languages.state.failed",
} as const satisfies Record<TestRun["state"], MessageKey>;

export const TEST_SET_ACT_WORDS = {
  bring: {
    test: "admin.safety.languages.bring.test",
    attack: "admin.safety.languages.bring.attack",
  },
  seal: {
    test: "admin.safety.languages.seal.test",
    attack: "admin.safety.languages.seal.attack",
  },
  run: {
    test: "admin.safety.languages.run.test",
    attack: "admin.safety.languages.run.attack",
  },
} as const satisfies Record<"bring" | "seal" | "run", Record<TestSetKind, MessageKey>>;
