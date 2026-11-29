export function decodeHtml(str = "") {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractSitemapUrls(xml = "", limit = 10) {
  const urls = [];
  const regex = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let m;
  while ((m = regex.exec(xml)) !== null && urls.length < limit) {
    urls.push(m[1].trim());
  }
  return urls;
}

export function parseSeoHtml(url, statusCode, html = "") {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtml(titleMatch[1]) : "";
  const metaDescMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const metaDescription = metaDescMatch ? decodeHtml(metaDescMatch[1]) : "";
  const canonicalMatch =
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i) ||
    html.match(/<link[^>]+href=["']([^"']*)["'][^>]+rel=["']canonical["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : "";
  const robotsMatch = html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i);
  const robotsMeta = robotsMatch ? robotsMatch[1].trim() : "";
  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  const h1 = h1Matches[0] ? decodeHtml(h1Matches[0][1].replace(/<[^>]+>/g, " ")) : "";
  const hasOpenGraph = /<meta[^>]+property=["']og:/i.test(html);

  const strippedText = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const wordCount = strippedText ? strippedText.split(" ").length : 0;

  const issues = [];
  if (statusCode >= 400 || statusCode === 0) issues.push("http_error");
  if (!title) issues.push("missing_title");
  else if (title.length > 65) issues.push("title_too_long");
  if (!metaDescription) issues.push("missing_meta_description");
  else if (metaDescription.length > 165) issues.push("meta_description_too_long");
  if (h1Matches.length === 0) issues.push("missing_h1");
  if (h1Matches.length > 1) issues.push("multiple_h1");
  if (!canonical) issues.push("missing_canonical");

  let score = 100;
  if (issues.includes("http_error")) score -= 50;
  if (issues.includes("missing_title")) score -= 20;
  if (issues.includes("title_too_long")) score -= 5;
  if (issues.includes("missing_meta_description")) score -= 15;
  if (issues.includes("meta_description_too_long")) score -= 5;
  if (issues.includes("missing_h1")) score -= 10;
  if (issues.includes("missing_canonical")) score -= 5;
  if (!hasOpenGraph) score -= 5;

  return {
    url,
    statusCode,
    title,
    titleLength: title.length,
    metaDescription,
    metaDescriptionLength: metaDescription.length,
    canonical,
    robotsMeta,
    h1Count: h1Matches.length,
    h1,
    hasOpenGraph,
    wordCount,
    issues,
    seoScore: Math.max(0, score)
  };
}

export async function runSeoAudit(input = {}) {
  const maxPages = Math.max(1, Math.min(Number(input.maxPages) || 10, 100));
  let targets = Array.isArray(input.urls) ? input.urls.filter(Boolean) : [];
  if (input.sitemapUrl) {
    const res = await fetch(input.sitemapUrl, { headers: { "User-Agent": "AgentDataSEO/1.0" } });
    if (res.ok) {
      const xml = await res.text();
      targets = [...targets, ...extractSitemapUrls(xml, maxPages)];
    }
  }
  if (targets.length === 0) targets = ["https://example.com"];
  const uniqueTargets = [...new Set(targets)].slice(0, maxPages);

  const results = [];
  for (const url of uniqueTargets) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "AgentDataSEO/1.0" },
        signal: AbortSignal.timeout(12000)
      });
      const html = await res.text();
      results.push(parseSeoHtml(res.url || url, res.status, html));
    } catch (err) {
      results.push({ ...parseSeoHtml(url, 0, ""), error: err.message });
    }
  }
  return results;
}
