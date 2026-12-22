/**
 * The setup of the plain unit tests (`*.test.ts`), which run without the browser stand-in: jsdom and the
 * overlay modules cost every file about a second, and most of these files draw nothing (INC-1713). A file
 * that needs a document says so in its first line, `// @vitest-environment jsdom`, and gets the component
 * tests' setup.
 */
if (typeof document !== "undefined") await import("./setup");

export {};
