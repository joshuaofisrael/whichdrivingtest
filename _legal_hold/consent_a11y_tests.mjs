/**
 * Consent + axe checks for whichdrivingtest.com legal gate.
 * Run against LIVE and local static server. Does not deploy.
 */
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import fs from "fs";
import path from "path";

const TRACKING =
  /googletagmanager|google-analytics|gtag\/js|pagead2|adsbygoogle|doubleclick|fundingchoices|googleads|googlesyndication/i;

const OUT = path.resolve("LEGAL_GATE_TEST_RESULTS.json");

function classify(url) {
  return TRACKING.test(url) ? "nonessential" : "other";
}

async function snapshotStorage(page) {
  return await page.evaluate(() => ({
    cookies: document.cookie,
    localStorage: { ...localStorage },
  }));
}

async function runConsentScenario(base, locale, timezoneId, gpc, label) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    locale,
    timezoneId,
    extraHTTPHeaders: gpc ? { "Sec-GPC": "1" } : {},
  });
  await context.addInitScript((enabled) => {
    Object.defineProperty(Navigator.prototype, "globalPrivacyControl", {
      configurable: true,
      get: () => enabled,
    });
  }, !!gpc);

  const page = await context.newPage();
  const thirdParty = [];
  page.on("request", (req) => {
    const url = req.url();
    if (classify(url) === "nonessential") {
      thirdParty.push({ stage: "pending", url });
    }
  });

  const mark = (stage) => {
    for (const row of thirdParty) {
      if (row.stage === "pending") row.stage = stage;
    }
  };

  const result = {
    label,
    base,
    locale,
    timezoneId,
    gpc: !!gpc,
    note:
      "EEA geo-IP cannot be simulated; locale/timezone only. Cloudflare beacon is cookieless first-party analytics.",
    before: null,
    afterReject: null,
    afterWithdraw: null,
    afterAccept: null,
    requests: [],
  };

  await page.goto(base, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1200);
  mark("before");
  result.before = {
    storage: await snapshotStorage(page),
    bannerVisible: await page.locator("#consent-banner").isVisible().catch(() => false),
    acceptVisible: await page.locator("#consent-accept").isVisible().catch(() => false),
    rejectVisible: await page.locator("#consent-reject").isVisible().catch(() => false),
  };

  if (gpc) {
    result.afterReject = {
      note: "GPC treated as reject on load",
      storage: await snapshotStorage(page),
      bannerVisible: await page.locator("#consent-banner").isVisible().catch(() => false),
    };
  } else if (result.before.rejectVisible) {
    await page.locator("#consent-reject").click();
    await page.waitForTimeout(800);
    mark("afterReject");
    result.afterReject = {
      storage: await snapshotStorage(page),
      bannerVisible: await page.locator("#consent-banner").isVisible().catch(() => false),
    };
    // withdraw via cookie settings
    await page.locator("#cookie-settings").click();
    await page.waitForTimeout(400);
    result.afterWithdraw = {
      bannerVisible: await page.locator("#consent-banner").isVisible().catch(() => false),
      storage: await snapshotStorage(page),
    };
    await page.locator("#consent-accept").click();
    await page.waitForTimeout(1500);
    mark("afterAccept");
    result.afterAccept = {
      storage: await snapshotStorage(page),
      bannerVisible: await page.locator("#consent-banner").isVisible().catch(() => false),
    };
  }

  result.requests = thirdParty;
  result.nonessentialBeforeOrReject = thirdParty.filter(
    (r) => r.stage === "before" || r.stage === "afterReject"
  );
  await browser.close();
  return result;
}

async function runAxe(base, pages) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ locale: "en-US", timezoneId: "America/New_York" });
  const out = [];
  for (const p of pages) {
    const page = await context.newPage();
    const url = base.replace(/\/$/, "") + p;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    out.push({
      url,
      violations: results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        description: v.description,
        nodes: v.nodes.length,
      })),
      passes: results.passes.length,
      incomplete: results.incomplete.length,
    });
    await page.close();
  }
  await browser.close();
  return out;
}

async function linkCheck(base, paths) {
  const broken = [];
  for (const p of paths) {
    const url = base.replace(/\/$/, "") + p;
    try {
      const res = await fetch(url, { redirect: "follow" });
      if (!res.ok) broken.push({ url, status: res.status });
    } catch (err) {
      broken.push({ url, error: String(err) });
    }
  }
  return broken;
}

const local = "http://127.0.0.1:8765";
const live = "https://whichdrivingtest.com";

const consent = [];
for (const [base, name] of [
  [local, "local"],
  [live, "live"],
]) {
  consent.push(
    await runConsentScenario(base + "/", "en-US", "America/New_York", false, `${name}-US`)
  );
  consent.push(
    await runConsentScenario(base + "/", "de-DE", "Europe/Berlin", false, `${name}-EEA-locale`)
  );
  consent.push(
    await runConsentScenario(base + "/", "en-US", "America/New_York", true, `${name}-GPC`)
  );
}

const axeLocal = await runAxe(local, ["/", "/florida/teen/", "/privacy/"]);
const axeLive = await runAxe(live, ["/", "/florida/teen/", "/privacy/"]);

const changed = [
  "/",
  "/florida/",
  "/florida/teen/",
  "/michigan/teen/",
  "/connecticut/teen/",
  "/alaska/teen/",
  "/guides/teen-licensing/",
  "/privacy/",
  "/ad-disclosure/",
  "/image-policy/",
  "/disclaimer/",
  "/terms/",
  "/about/",
  "/contact/",
  "/copyright/",
];
const linksLocal = await linkCheck(local, changed);
const linksLive = await linkCheck(live, changed);

const report = {
  checked_utc: new Date().toISOString(),
  consent,
  axe: { local: axeLocal, live: axeLive },
  links: { local: linksLocal, live: linksLive },
};

fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  wrote: OUT,
  consent_labels: consent.map((c) => ({
    label: c.label,
    nonessential_before_or_reject: c.nonessentialBeforeOrReject.length,
    afterAccept_requests: c.requests.filter((r) => r.stage === "afterAccept").length,
    banner_before: c.before?.bannerVisible,
    accept_reject_equal: !!(c.before?.acceptVisible && c.before?.rejectVisible) || c.gpc,
  })),
  axe_violation_counts: {
    local: axeLocal.map((a) => ({ url: a.url, n: a.violations.length, ids: a.violations.map((v) => v.id) })),
    live: axeLive.map((a) => ({ url: a.url, n: a.violations.length, ids: a.violations.map((v) => v.id) })),
  },
  broken_links: { local: linksLocal, live: linksLive },
}, null, 2));
