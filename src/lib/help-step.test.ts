import { expect, it } from "vitest";

import { helpStep } from "./help-step";

it("HST-1 a step to the form opens it in place with what its address says: the kind and the topic, or neither uf:S26.2", () => {
  expect(helpStep("/contact")).toEqual({ kind: "form", about: null, topic: null });
  expect(helpStep("/contact?topic=safety")).toEqual({ kind: "form", about: null, topic: "safety" });
  expect(helpStep("/help?about=privacy&topic=my_data")).toEqual({
    kind: "form",
    about: "privacy",
    topic: "my_data",
  });
  // A value of another shape is dropped, never guessed.
  expect(helpStep("/contact?about=legal&topic=Not%20A%20Key")).toEqual({
    kind: "form",
    about: null,
    topic: null,
  });
});

it("HST-2 every other page of our own site is a link, with its query and mark uf:S26.2", () => {
  expect(helpStep("/post")).toEqual({ kind: "link", href: "/post" });
  expect(helpStep("/settings?tab=1#security")).toEqual({
    kind: "link",
    href: "/settings?tab=1#security",
  });
  expect(helpStep("/contact/confirm")).toEqual({ kind: "link", href: "/contact/confirm" });
});

it("HST-3 no step, another site, a script, a mark alone or a path with two slashes draws no button", () => {
  for (const step of [
    null,
    "",
    "https://example.com/x",
    "//example.com/x",
    "javascript:alert(1)",
    "mailto:a@example.com",
    "#top",
    "post",
  ])
    expect(helpStep(step), String(step)).toBeNull();
});

it("HST-4 the form's own address, /help/contact, is a step to the form with what it says (lovable-lx8) uf:S26.2", () => {
  expect(helpStep("/help/contact")).toEqual({ kind: "form", about: null, topic: null });
  expect(helpStep("/help/contact/?about=place&topic=places")).toEqual({
    kind: "form",
    about: "place",
    topic: "places",
  });
  expect(helpStep("/help/confirm")).toEqual({ kind: "link", href: "/help/confirm" });
});
