import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { cleanup, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission, permissionOf } from "@/features/permissions/use-may-call";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({
  held: [] as string[],
  status: "draft" as "draft" | "published",
}));
vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn(), language: "en" }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    search: _search,
    ...rest
  }: {
    children: ReactNode;
    to: string;
    search?: unknown;
  }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
  useNavigate: () => vi.fn(),
  useSearch: () => ({}),
}));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShell: () => ({ permissions: state.held }),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.held, loading: false, error: null }),
}));
vi.mock("@/features/admin/users/use-admin-users", () => ({
  useCountries: () => ({ data: [], error: null }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) =>
    children(async (run) => run()),
}));
vi.mock("@/features/legal/legal-text", () => ({ LegalText: () => null }));
vi.mock("./use-legal", () => ({
  useBaseLanguages: () => ({ data: [], isPending: false, error: null }),
  useLegalSettings: () => ({
    data: { notice_days: 30, review_months: 6 },
    isPending: false,
    error: null,
  }),
  useLegalDocuments: () => ({
    data: [
      {
        document_id: "scratch-legal",
        kind: "qz_legal",
        country_code: null,
        review: null,
        versions: [
          {
            version_id: "scratch-version",
            version: 1,
            status: "draft",
            label: "Scratch",
            material: null,
            effective_at: null,
            published_at: null,
            created_at: "2026-11-17T00:00:00Z",
            languages: [],
            missing_languages: [],
          },
        ],
      },
    ],
    isPending: false,
    error: null,
  }),
  useLegalVersion: () => ({
    data: {
      document_id: "scratch-legal",
      version_id: "scratch-version",
      kind: "qz_legal",
      country_code: null,
      version: 1,
      status: state.status,
      label: "Scratch",
      body_en: "Body",
      body_am: "",
      texts: {},
      changelog: "",
      settings_snapshot: {},
      missing_languages: [],
      published_at: null,
      effective_at: null,
    },
    isPending: false,
    error: null,
  }),
  useLegalWrites: () =>
    Object.fromEntries(
      ["save", "facts", "review", "translation", "publish", "discard"].map((key) => [
        key,
        { mutateAsync: vi.fn(), isPending: false },
      ]),
    ),
}));

import { LEGAL_EDITOR_ACTS } from "@/features/legal/legal-editor-acts";
import { LegalEditorForm } from "./legal-editor-form";
import { LegalPage } from "./legal-page";
import { LegalVersionView } from "./legal-version-view";
import type { LegalSettings } from "./legal-service";

const facts: LegalSettings = {
  operator_name: "Scratch",
  operator_address: "Address",
  governing_law: "Law",
  legal_email: "legal@example.invalid",
  privacy_email: "privacy@example.invalid",
  security_email: "security@example.invalid",
  operator_details: "",
  legal_phone: "",
  copyright_agent: "",
  liability_limit_usd: 0,
  notice_days: 30,
  response_days: 30,
  response_extra_days: 30,
  listed_ad_keep_months: 12,
  deleted_ad_keep_months: 12,
  dispute_keep_years: 5,
  account_keep_months: 24,
  technical_keep_months: 12,
  message_keep_months: 12,
  sold_visible_days: 30,
  appeal_months: 6,
  claims_limit_months: 24,
  talk_first_days: 30,
  complaint_ack_days: 30,
  review_months: 6,
};

const VIEWERS = [
  {
    name: "view only",
    held: [doorPermission("admin_legal_documents")],
    opens: false,
    creates: false,
  },
  {
    name: "edit only",
    held: [doorPermission("admin_legal_documents"), doorPermission("admin_save_legal_draft")],
    opens: true,
    creates: true,
  },
  {
    name: "publish only",
    held: [doorPermission("admin_legal_documents"), doorPermission("admin_publish_legal_version")],
    opens: true,
    creates: false,
  },
  {
    name: "edit and publish",
    held: [
      doorPermission("admin_legal_documents"),
      doorPermission("admin_save_legal_draft"),
      doorPermission("admin_publish_legal_version"),
    ],
    opens: true,
    creates: true,
  },
] as const;

afterEach(cleanup);

describe("INC-1370 the legal editor opens for a viewer who may save or publish", () => {
  it("LGE-1 the list's Edit draft follows save or publish; New version and Add country follow save uf:A15.4", () => {
    for (const { name, held, opens, creates } of VIEWERS) {
      cleanup();
      state.held = [...held];
      render(<LegalPage />);
      expect(screen.queryAllByTestId("legal-edit-draft"), name).toHaveLength(opens ? 1 : 0);
      expect(screen.queryAllByTestId("legal-new-version").length > 0, name).toBe(creates);
      expect(screen.queryAllByTestId("legal-add-country").length > 0, name).toBe(creates);
      // The editor the link leads to admits exactly the viewers the link is drawn for: the layout
      // opens a page when the viewer holds the permission of any act it declares (route-acts.ts).
      expect(
        LEGAL_EDITOR_ACTS.some((act) =>
          held.some((permission) => permission === permissionOf(act)),
        ),
        name,
      ).toBe(opens);
    }
  });

  it("LGE-2 the version view's Edit draft follows save or publish, and only on a draft uf:A15.4", () => {
    for (const { name, held, opens } of VIEWERS) {
      cleanup();
      state.held = [...held];
      state.status = "draft";
      render(<LegalVersionView versionId="scratch-version" />);
      expect(screen.queryByTestId("legal-edit-draft") !== null, name).toBe(opens);
      cleanup();
      state.status = "published";
      render(<LegalVersionView versionId="scratch-version" />);
      expect(screen.queryByTestId("legal-edit-draft"), name).toBeNull();
    }
  });

  it("LGE-3 a publish-only viewer's editor offers Publish and never Save uf:A16.4", () => {
    state.held = [
      doorPermission("admin_legal_documents"),
      doorPermission("admin_publish_legal_version"),
    ];
    render(<LegalEditorForm kind="qz_legal" facts={facts} draft first={false} />);
    expect(screen.getByTestId("legal-publish")).toBeInTheDocument();
    expect(screen.queryByTestId("legal-save-draft")).toBeNull();
  });
});
