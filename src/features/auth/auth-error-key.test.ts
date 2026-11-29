import { describe, expect, it } from "vitest";

import { providerError } from "@/test/provider-errors";

import { toErrorKey } from "./auth-error-key";

const weak = (reasons?: string[]) => ({
  message: "Password is known to be weak and easy to guess",
  code: "weak_password",
  status: 422,
  reasons,
});

describe("toErrorKey — weak and leaked passwords", () => {
  it("(i) the leaked reason alone answers the leaked key", () => {
    expect(toErrorKey(weak(["pwned"]))).toBe("auth.errorLeakedPassword");
  });
  it("(ii) a length reason answers the weak key", () => {
    expect(toErrorKey(weak(["length"]))).toBe("auth.errorWeakPassword");
  });
  it("(iii) the leaked reason with another answers the weak key", () => {
    expect(toErrorKey(weak(["pwned", "characters"]))).toBe("auth.errorWeakPassword");
  });
  it("(iv) no reasons answer the weak key", () => {
    expect(toErrorKey(weak())).toBe("auth.errorWeakPassword");
    expect(toErrorKey(weak([]))).toBe("auth.errorWeakPassword");
  });
  it("(v) the old message test still answers the weak key", () => {
    expect(toErrorKey({ message: "Password should be at least 8 characters" })).toBe(
      "auth.errorWeakPassword",
    );
  });
});

describe("toErrorKey — other branches unchanged by the move", () => {
  it("(vi) invalid credentials", () => {
    expect(toErrorKey({ message: "x", code: "invalid_credentials", status: 400 })).toBe(
      "auth.errorInvalidCredentials",
    );
  });
  it("(vi) e-mail in use", () => {
    expect(toErrorKey({ message: "User already registered" })).toBe("auth.errorEmailInUse");
  });
  it("(vi) the 429 status", () => {
    expect(toErrorKey({ message: "slow down", status: 429 })).toBe("auth.errorRateLimited");
  });
});

describe("toErrorKey — a throwaway mail domain (bundle 16 turn S2, D185)", () => {
  it("(vii) the sign-up hook's refusal answers its own key, ahead of the generic e-mail check", () => {
    const hook = {
      message: "disposableEmail: sign-ups from throwaway mail services are not accepted",
      status: 403,
    };
    expect(toErrorKey(hook)).toBe("auth.errorDisposableEmail");
    expect(toErrorKey({ ...hook, code: "validation_failed" })).toBe("auth.errorDisposableEmail");
    // A plain invalid address keeps its key.
    expect(toErrorKey({ message: "Unable to validate email address: invalid format" })).toBe(
      "auth.errorInvalidEmail",
    );
  });
});

describe("toErrorKey — sign-ups paused by staff (Cursor bundle C2a)", () => {
  it("the hook's refusal answers its own key, whatever code the provider puts beside it", () => {
    const hook = { message: "signupsPaused", status: 403 };
    expect(toErrorKey(hook)).toBe("auth.errorSignupsPaused");
    expect(toErrorKey({ ...hook, code: "validation_failed" })).toBe("auth.errorSignupsPaused");
    expect(toErrorKey({ message: "slow down", status: 403 })).toBe("auth.errorGeneric");
  });
});

describe("toErrorKey — a confirmation e-mail that cannot be sent (bundle 22 turn 32, INC-822)", () => {
  // Quoted verbatim from supabase/auth internal/api/mail.go.
  for (const message of [
    "Error sending confirmation email",
    "Error sending recovery email",
    "Error sending magic link email",
  ]) {
    it(`"${message}" answers the mail word`, () => {
      expect(toErrorKey({ message, code: "unexpected_failure", status: 500 })).toBe(
        "auth.errorMailSend",
      );
    });
  }
  it("an address the mail server will not send to answers the mail word", () => {
    expect(
      toErrorKey({
        message: 'Email address "a@example.com" cannot be used as it is not authorized',
        code: "email_address_not_authorized",
        status: 400,
      }),
    ).toBe("auth.errorMailSend");
  });
  it("another 500 stays generic", () => {
    expect(
      toErrorKey({
        message: "Database error saving new user",
        code: "unexpected_failure",
        status: 500,
      }),
    ).toBe("auth.errorGeneric");
  });
});

describe("toErrorKey — each provider code the family names reads its words (INC-1147, wave 2)", () => {
  const codes: Array<[string, string]> = [
    ["email_not_confirmed", "auth.errorEmailNotConfirmed"],
    ["invalid_credentials", "auth.errorInvalidCredentials"],
    ["user_already_exists", "auth.errorEmailInUse"],
    ["single_identity_not_deletable", "auth.errorLastMethod"],
    ["weak_password", "auth.errorWeakPassword"],
    ["email_address_not_authorized", "auth.errorMailSend"],
    ["validation_failed", "auth.errorInvalidEmail"],
    ["over_request_rate_limit", "auth.errorRateLimited"],
    ["over_email_send_rate_limit", "auth.errorRateLimited"],
  ];
  for (const [code, key] of codes) {
    it(`${code} answers ${key} whatever its message says`, () => {
      expect(toErrorKey({ message: "words nothing above names", code })).toBe(key);
    });
  }
  it("a code the family does not name, and no sentence, answers the generic key", () => {
    expect(toErrorKey({ message: "words nothing above names", code: "unexpected_failure" })).toBe(
      "auth.errorGeneric",
    );
    expect(toErrorKey({ message: "" })).toBe("auth.errorGeneric");
  });
  it("a refused address's message that names the e-mail address keeps the mail word by its code, ahead of the sentence", () => {
    expect(
      toErrorKey({
        message: 'Email address "a@example.com" cannot be used as it is not authorized',
        code: "email_address_not_authorized",
      }),
    ).toBe("auth.errorMailSend");
  });
});

describe("toErrorKey — the server's real errors (INC-1275, INC-1278)", () => {
  it("AEK-1 the same password again reads its own word, not the weak-password word its message resembles", () => {
    expect(toErrorKey(providerError("same_password"))).toBe("auth.errorSamePassword");
    // The weak-password error keeps its word: its message carries the same sentence.
    expect(toErrorKey(providerError("weak_password"))).toBe("auth.errorWeakPassword");
  });
});
