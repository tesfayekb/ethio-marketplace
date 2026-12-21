import { describe, expect, it } from "vitest";

import { CANONICAL_ORIGIN, SITE_HOSTS, siteOrigin } from "./site-origin";

/**
 * Cursor stage 5, lane C-2 (contract 3, INC-1440) — the origin a written address is built on:
 * the request's own when its host is one of the site's, the canonical one otherwise.
 */

const at = (url: string) => siteOrigin(new Request(url));

describe("the site origin (INC-1440)", () => {
  it("SIO-1 a request on each listed site host keeps its own origin, scheme and port as it came", () => {
    expect(at("https://my-market-dawn.lovable.app/sitemap.xml")).toBe(
      "https://my-market-dawn.lovable.app",
    );
    expect(at("https://ethio.com/sitemap.xml")).toBe("https://ethio.com");
    expect(at("https://www.ethio.com/sitemap.xml")).toBe("https://www.ethio.com");
    expect(
      at("https://id-preview--b0521dfa-0e8c-4bc6-a635-16d3246b540f.lovable.app/sitemap.xml"),
    ).toBe("https://id-preview--b0521dfa-0e8c-4bc6-a635-16d3246b540f.lovable.app");
    expect(at("http://ethio.com:8443/l/x?utm=1#top")).toBe("http://ethio.com:8443");
  });

  it("SIO-2 the loopback hosts keep their origin on any port", () => {
    expect(at("http://localhost:3000/sitemap.xml")).toBe("http://localhost:3000");
    expect(at("http://localhost/sitemap.xml")).toBe("http://localhost");
    expect(at("http://127.0.0.1:8080/sitemap.xml")).toBe("http://127.0.0.1:8080");
    expect(at("http://[::1]:5173/sitemap.xml")).toBe("http://[::1]:5173");
  });

  it("SIO-3 a host the list does not hold gets the canonical origin: another site, a look-alike, a suffix or prefix of a listed host, a listed host's subdomain, an address", () => {
    for (const url of [
      "https://evil.example/sitemap.xml",
      "https://ethio.com.evil.example/sitemap.xml",
      "https://my-market-dawn.lovable.app.evil.example/sitemap.xml",
      "https://notethio.com/sitemap.xml",
      "https://sub.ethio.com/sitemap.xml",
      "https://localhost.evil.example/sitemap.xml",
      "https://10.0.0.5:3000/sitemap.xml",
      "https://ethio-market-dawn.lovable.app/sitemap.xml",
    ])
      expect(at(url), url).toBe(CANONICAL_ORIGIN);
  });

  it("SIO-4 a host that differs only in case is the listed one, written as the parser writes it; the list's first host is the canonical origin's", () => {
    expect(at("https://ETHIO.com/x")).toBe("https://ethio.com");
    expect(at("https://My-Market-Dawn.Lovable.App/x")).toBe("https://my-market-dawn.lovable.app");
    expect(CANONICAL_ORIGIN).toBe(`https://${SITE_HOSTS[0]}`);
    expect(new Set(SITE_HOSTS).size).toBe(SITE_HOSTS.length);
  });
});
