# Website & Sitemap SEO Auditor (Zero Proxy, MCP Ready)

Audit any list of URLs — or a whole **XML sitemap** — for on-page SEO health in seconds. Every page gets an **SEO score (0–100)** and a machine-readable **`issues` array** you can act on immediately. **No proxies, no browser, no login.**

Built for **SEO agencies, content teams, web developers, and AI agents (Claude, Cursor, n8n, LangChain via Apify MCP)** that need fast, structured technical-SEO checks at scale.

## What does it check?
| Signal | Field(s) |
|---|---|
| HTTP status & final URL (after redirects) | `statusCode`, `url` |
| `<title>` text and length | `title`, `titleLength` |
| Meta description text and length | `metaDescription`, `metaDescriptionLength` |
| Canonical URL | `canonical` |
| Robots meta (`noindex`, `nofollow`) | `robotsMeta` |
| H1 count and primary H1 text | `h1Count`, `h1` |
| OpenGraph tags present | `hasOpenGraph` |
| Visible body word count (thin-content check) | `wordCount` |
| Actionable problems | `issues` |
| Overall score | `seoScore` |

**Issue codes:** `http_error`, `missing_title`, `title_too_long` (>65 chars), `missing_meta_description`, `meta_description_too_long` (>165 chars), `missing_h1`, `multiple_h1`, `missing_canonical`.

## Use cases
- **Pre-launch QA:** audit a staging sitemap before going live.
- **Client reporting:** export a CSV/Excel of every page with its score and issues.
- **Content audits:** find thin pages (`wordCount`), duplicate/missing titles and descriptions.
- **Monitoring:** schedule a daily run on your sitemap and alert on new `http_error` or `missing_title` issues.
- **AI agents:** let an LLM agent audit a site and propose fixes directly from the JSON.

## Input
| Field | Type | Description |
|---|---|---|
| `urls` | Array | Page URLs to audit |
| `sitemapUrl` | String | Optional XML sitemap URL; pages are discovered automatically |
| `maxPages` | Integer | Max pages to audit (1–100, default 10) |

```json
{
  "sitemapUrl": "https://www.example.com/sitemap.xml",
  "maxPages": 50
}
```

## Output example
```json
{
  "url": "https://example.com/",
  "statusCode": 200,
  "title": "Example Domain",
  "titleLength": 14,
  "metaDescription": "",
  "canonical": "",
  "h1Count": 1,
  "h1": "Example Domain",
  "hasOpenGraph": false,
  "wordCount": 28,
  "issues": ["missing_meta_description", "missing_canonical"],
  "seoScore": 75
}
```

## Pricing (Pay-Per-Event)
- **`$0.002` per audited page** (`page-audited`). Auditing 100 pages costs about \$0.20 — no monthly rental.

## API & MCP integration
- **Actor ID:** `omerblau/website-seo-sitemap-audit-mcp`
- **Sync REST API:** `POST https://api.apify.com/v2/acts/omerblau~website-seo-sitemap-audit-mcp/run-sync-get-dataset-items?token=YOUR_TOKEN`
- **MCP:** add this Actor to the Apify MCP server (`https://mcp.apify.com`) and call it as a tool from Claude Desktop, Cursor, or any MCP client.

## FAQ
**Does it render JavaScript?** No — it analyses the server-rendered HTML, which is what most search crawlers see first. This keeps runs fast and cheap.
**Do I need proxies?** No. Pages are fetched directly with a 12-second timeout per page.
**What happens if a page fails?** You still get a row with `statusCode: 0`, an `error` message, and `http_error` in `issues`.
