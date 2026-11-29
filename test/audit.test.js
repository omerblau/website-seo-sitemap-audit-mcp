import test from "node:test";
import assert from "node:assert/strict";
import { parseSeoHtml, extractSitemapUrls, runSeoAudit } from "../src/audit.js";

test("parseSeoHtml and extractSitemapUrls parse SEO metadata cleanly", () => {
  const xml = "<urlset><url><loc>https://example.com/a</loc></url><url><loc>https://example.com/b</loc></url></urlset>";
  assert.deepEqual(extractSitemapUrls(xml, 5), ["https://example.com/a", "https://example.com/b"]);

  const html = '<html><head><title>Hello World</title><meta name="description" content="Desc"><link rel="canonical" href="https://example.com"></head><body><h1>Main</h1><p>One two three</p></body></html>';
  const res = parseSeoHtml("https://example.com", 200, html);
  assert.equal(res.title, "Hello World");
  assert.equal(res.h1Count, 1);
  assert.equal(res.canonical, "https://example.com");
});

test("live smoke test audits a live webpage", async () => {
  const items = await runSeoAudit({ urls: ["https://www.iana.org/domains/reserved"], maxPages: 1 });
  assert.equal(items.length, 1);
  assert.equal(items[0].statusCode, 200);
  assert.ok(items[0].title.length > 0);
});
