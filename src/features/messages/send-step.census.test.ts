import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

/**
 * lovable-lx2 part 2b (INC-1743) — ONE NEXT STEP OF A REFUSED SEND. A refusal's reader names its
 * step (`SendStep`, message-refusals.ts) and send-step.tsx alone turns a step into its link or
 * button. This census names every file that draws a step, and fails on a file that compares a
 * step with one of the drawn ones itself: a switch of its own.
 */
const DRAWER = "src/features/messages/send-step.tsx";

/** Every file that draws a refused send's step, through the one component. */
const DRAWERS = [
  "src/features/account/paused-section.tsx",
  "src/features/contact/contact-form.tsx",
  "src/features/contact/request-view.tsx",
  "src/features/messages/conversation-view.tsx",
  "src/features/messages/message-sheet-body.tsx",
  "src/features/messages/question-row.tsx",
];

/**
 * A comparison or a `case` of a step the component draws (notifications, setName, requests,
 * allMessages, viewAd, leave); `retry` and `reload` are a caller's own to act on.
 */
const OWN_SWITCH =
  /step\s*[!=]==\s*"(?:notifications|setName|requests|allMessages|viewAd|leave)"|case\s+"(?:notifications|setName|requests|allMessages|viewAd|leave)"\s*:/;

/** A file is read only where it holds a refusal's step at all (a menu's own `case "leave"` is not one). */
const ownSwitch = (text: string): boolean =>
  /\bSendStep\b|\.step\b/.test(text) && OWN_SWITCH.test(text);

describe("one next step of a refused send (INC-1743)", () => {
  it(
    "OSS-1 only send-step.tsx turns a step into its link or button, and its drawers are these",
    () => {
      expect(ownSwitch('refusal.step === "notifications" ? a : b')).toBe(true);
      expect(ownSwitch('switch (refusal.step) { case "leave": return x; }')).toBe(true);
      expect(ownSwitch('switch (event.type) { case "leave": return x; }')).toBe(false);
      expect(ownSwitch('refusal.step === "retry"')).toBe(false);
      const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true });
      expect(files.length).toBeGreaterThan(0);
      const read = files.map((path) => [path, readFileSync(path, "utf8")] as const);
      expect(
        read.filter(([path, text]) => path !== DRAWER && ownSwitch(text)).map(([p]) => p),
      ).toEqual([]);
      expect(ownSwitch(readFileSync(DRAWER, "utf8"))).toBe(true);
      expect(
        read
          .filter(([path, text]) => path !== DRAWER && /<SendStep\b/.test(text))
          .map(([path]) => path)
          .sort(),
      ).toEqual(DRAWERS);
    },
    TREE_SCAN_MS,
  );
});
