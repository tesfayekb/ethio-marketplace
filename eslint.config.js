import js from "@eslint/js";
import eslintPluginPrettier from "eslint-plugin-prettier/recommended";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

/**
 * Foundations turn 21 (INC-891) — ONE LIST PER LINT CONCERN. Flat config
 * REPLACES a rule's options for a file: a later block that sets
 * `no-restricted-syntax` drops every selector an earlier block gave the same
 * file. Each list below is its concern's one definition; every block composes
 * the lists its files owe, and scripts/conformance/lint-rules.test.ts
 * (CF-LINT-1…3) checks every file under src/ and e2e/ against the owed table.
 */
export const RESTRICTED_SYNTAX = {
  // DEC-025 — typed clients: every file under src/.
  typedClient: [
    {
      selector: "CallExpression[callee.name='createClient']:not([typeArguments])",
      message:
        "DEC-025: pass the generated schema — createClient<Database>(…). An untyped client makes every table, column and RPC argument `any`.",
    },
  ],
  // INC-815 — a caught error is read with errorText: every file under src/
  // except the tests and the platform's lovable-error-reporting.ts.
  caughtError: [
    {
      selector: "BinaryExpression[operator='instanceof'][right.name='Error']",
      message:
        "INC-815: a caught error may be a plain { message } object (a Supabase door's refusal), not an Error. Read it with errorText (src/lib/error-text.ts). A line that truly needs an Error instance carries an eslint-disable-next-line comment with its reason.",
    },
  ],
  // DEC-370 (INC-826) — a link is never built at its sink: an `href` attribute or a
  // `.href =` takes a literal, a named value (judged by its type, scripts/conformance/
  // safe-href.test.ts CF-HREF-1) or a call of src/lib/safe-href.ts — never a template, a
  // concatenation or another call. Every file under src/ except the tests.
  safeHref: [
    {
      selector:
        "JSXAttribute[name.name='href'] > JSXExpressionContainer > :matches(TemplateLiteral[expressions.length>0], BinaryExpression, CallExpression:not([callee.name=/^(safeHref|siteHref|appObjectUrl)$/]))",
      message:
        "DEC-370: build a link with safeHref, siteHref or appObjectUrl (src/lib/safe-href.ts) and pass its answer.",
    },
    {
      selector:
        "AssignmentExpression[left.property.name='href'][right.type=/^(TemplateLiteral|BinaryExpression|CallExpression)$/]:not([right.callee.name=/^(safeHref|siteHref|appObjectUrl)$/]):not([right.expressions.length=0])",
      message:
        "DEC-370: build a link with safeHref, siteHref or appObjectUrl (src/lib/safe-href.ts) and pass its answer.",
    },
  ],
  // INC-1121 (the pictures turn) — every raster image is drawn through Picture
  // (src/components/ui/picture.tsx): every file under src/ except the tests and
  // the primitive's own file. scripts/conformance/pictures.test.ts
  // (CF-PICTURE-1…3) is the census beside it.
  picture: [
    {
      selector: "JSXOpeningElement[name.name='img']",
      message:
        "INC-1121: draw a picture through Picture (src/components/ui/picture.tsx). A hand-sized img resolves differently by browser engine.",
    },
  ],
  // DEC-237 — the route boundary: src/routes/** and src/server/** outside the
  // block's ignores (CF-RT-5 keeps those equal to routes-allowlist.txt).
  routeBoundary: [
    {
      selector:
        "CallExpression[callee.object.name='request'][callee.property.name=/^(json|formData|arrayBuffer|text)$/]",
      message: "a route reads its body through defineRoute's schema or form",
    },
    {
      selector: "NewExpression[callee.name='Response']",
      message: "answers come from src/server/answer.ts",
    },
    {
      selector: "CallExpression[callee.name='fetch']",
      message: "outside calls go through upstream()",
    },
    {
      selector: "CallExpression[callee.name='createClient']",
      message: "clients come from user-client.ts",
    },
  ],
  // DEC-027 — spec lint: every e2e/**/*.ts.
  specLint: [
    {
      selector: "CallExpression[callee.property.name='first']",
      message: "twin helpers per J5",
    },
    {
      selector: "MemberExpression[object.name='test'][property.name='only']",
      message: "test.only never lands: it silently green-washes the whole file",
    },
    {
      selector: "CallExpression[callee.property.name='waitForTimeout']",
      message: "poll on truth, never sleep",
    },
  ],
};

/**
 * INC-1766 (cursor-stage3-x4) — NO REMAINDER OF A CRYPTOGRAPHIC DRAW: a byte's remainder by 26 is
 * uneven, so a test's letters are drawn with randomInt. The rule follows the draw through member
 * reads, calls on it, a variable, a buffer it filled and a callback's parameter.
 */
const DRAWS = /^(randomBytes|pseudoRandomBytes|randomFillSync|getRandomValues)$/;
const nameOfCall = (call) => call.callee.name ?? call.callee.property?.name ?? "";
const isDraw = (node) => node?.type === "CallExpression" && DRAWS.test(nameOfCall(node));

export const noRandomRemainder = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      remainder:
        "INC-1766: a remainder of a cryptographic random draw is uneven; draw with randomInt (node:crypto).",
    },
  },
  create(context) {
    const variableOf = (id) => {
      for (let scope = context.sourceCode.getScope(id); scope; scope = scope.upper) {
        const found = scope.set.get(id.name);
        if (found) return found;
      }
      return null;
    };
    const fromDraw = (node, seen = new Set()) => {
      if (!node || seen.has(node)) return false;
      seen.add(node);
      const on = (next) => fromDraw(next, seen);
      if (isDraw(node)) return true;
      switch (node.type) {
        case "CallExpression":
          return on(node.callee.object) || node.arguments.some(on);
        case "MemberExpression":
          return on(node.object);
        case "SpreadElement":
        case "UnaryExpression":
        case "AwaitExpression":
          return on(node.argument);
        case "TSNonNullExpression":
        case "TSAsExpression":
          return on(node.expression);
        case "ArrayExpression":
          return node.elements.some(on);
        case "NewExpression":
          return node.arguments.some(on);
        case "BinaryExpression":
        case "LogicalExpression":
          return on(node.left) || on(node.right);
        case "ConditionalExpression":
          return on(node.consequent) || on(node.alternate);
        case "Identifier": {
          const variable = variableOf(node);
          if (!variable) return false;
          if (
            variable.references.some(
              ({ identifier }) =>
                isDraw(identifier.parent) && identifier.parent.arguments.includes(identifier),
            )
          )
            return true;
          return variable.defs.some((def) => {
            if (def.type === "Variable") return on(def.node.init);
            const host = def.type === "Parameter" ? def.name.parent?.parent : null;
            return (
              host?.type === "CallExpression" && (on(host.callee.object) || on(host.arguments[0]))
            );
          });
        }
        default:
          return false;
      }
    };
    const judge = (node) => {
      if (fromDraw(node.left)) context.report({ node, messageId: "remainder" });
    };
    return {
      "BinaryExpression[operator='%']": judge,
      "AssignmentExpression[operator='%=']": judge,
    };
  },
};

export default tseslint.config(
  {
    ignores: [
      "dist",
      ".output",
      ".vinxi",
      "src/integrations/supabase/types.ts",
      "src/routeTree.gen.ts",
      // Platform-injected, regeneration-owned auth storage broker (INC-087).
      // Knowledge E5 / INC-011 machine-generated exemption: it carries the
      // "automatically generated. Do not edit it directly." banner and is
      // rewritten by the platform on every injection, so in-place formatting
      // would not survive. Exemption is scoped to this exact file.
      "src/integrations/supabase/previewAuthStorage.ts",
    ],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "server-only",
              message:
                "TanStack Start does not use the Next.js `server-only` package. Rename the module to `*.server.ts` or mark it with `@tanstack/react-start/server-only`.",
            },
          ],
        },
      ],
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
  {
    // DEC-025 — TYPED CLIENTS (app code). An untyped `createClient` types every
    // table, column and RPC argument as `any`, which is exactly what let the
    // misspelled RPC argument `_user_id` compile and ship (INC-096d).
    // Selector censused against the installed @typescript-eslint parser: the
    // generic list hangs off `typeArguments` (the v6+ name), so a call with no
    // type argument is the `:not([typeArguments])` case.
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...RESTRICTED_SYNTAX.typedClient,
        ...RESTRICTED_SYNTAX.caughtError,
        ...RESTRICTED_SYNTAX.safeHref,
        ...RESTRICTED_SYNTAX.picture,
      ],
    },
  },
  {
    // INC-1121 — the picture primitive is the one file that writes an img.
    files: ["src/components/ui/picture.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...RESTRICTED_SYNTAX.typedClient,
        ...RESTRICTED_SYNTAX.caughtError,
        ...RESTRICTED_SYNTAX.safeHref,
      ],
    },
  },
  {
    // INC-815 — a later block replaces the rule for its files: tests may assert
    // on Error instances, and the platform's lovable-error-reporting.ts stays as
    // it is. These files keep the DEC-025 selector alone.
    files: ["src/**/*.test.{ts,tsx}", "src/lib/lovable-error-reporting.ts"],
    rules: {
      "no-restricted-syntax": ["error", ...RESTRICTED_SYNTAX.typedClient],
    },
  },
  {
    // Foundations turn 2 (DEC-237) — THE ROUTE BOUNDARY. A route reads its body
    // through defineRoute's schema, answers through src/server/answer.ts, calls
    // out through upstream() and takes its clients from user-client.ts. The
    // ignore list IS scripts/conformance/routes-allowlist.txt's paths (CF-RT-5
    // checks both ways); as a wave moves its routes, both shrink in one edit.
    files: ["src/routes/**/*.{ts,tsx}", "src/server/**/*.ts"],
    ignores: [
      "src/server/route.ts",
      "src/server/answer.ts",
      "src/server/upstream.ts",
      "src/server/supabase/user-client.ts",
      "src/server/door.ts",
      "src/server/listings/own-listing.ts",
      "**/*.test.ts",
      "**/*.test.tsx",
      // ROUTES-BOUNDARY-IGNORES-BEGIN
      "src/integrations/supabase/previewAuthStorage.ts", // the platform's file (INC-087)
      // ROUTES-BOUNDARY-IGNORES-END
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...RESTRICTED_SYNTAX.typedClient,
        ...RESTRICTED_SYNTAX.caughtError,
        ...RESTRICTED_SYNTAX.safeHref,
        ...RESTRICTED_SYNTAX.picture,
        ...RESTRICTED_SYNTAX.routeBoundary,
      ],
    },
  },
  {
    // DEC-027 — SPEC LINT. Three failure classes the e2e suite paid for more
    // than once; each is cheaper to catch here than in a CI run.
    files: ["e2e/**/*.ts"],
    rules: {
      "no-restricted-syntax": ["error", ...RESTRICTED_SYNTAX.specLint],
    },
  },
  {
    // INC-1766 — the browser tests and the tools draw without a remainder.
    files: ["e2e/**/*.{ts,js,mjs}", "scripts/**/*.{ts,js,mjs}"],
    plugins: { local: { rules: { "no-random-remainder": noRandomRemainder } } },
    rules: { "local/no-random-remainder": "error" },
  },
  eslintPluginPrettier,
);
