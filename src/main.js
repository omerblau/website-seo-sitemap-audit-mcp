import { Actor } from "apify";
import { runSeoAudit } from "./audit.js";

await Actor.init();
const input = (await Actor.getInput()) || {};
const results = await runSeoAudit(input);
console.log(`Audited ${results.length} pages.`);

for (let i = 0; i < results.length; i += 25) {
  const batch = results.slice(i, i + 25);
  const res = await Actor.pushData(batch, "page-audited");
  if (res?.eventChargeLimitReached) break;
}
await Actor.exit();
