// 使い方: node windows-font-check.mjs 出力先 名前=URL ...
import fs from "node:fs";
import { chromium } from "playwright";

const [out, ...targets] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });

const views = { pc: { width: 1280, height: 720, dpr: 1 }, sp: { width: 390, height: 844, dpr: 2 } };
const places = { hero: null, intro: "main > section:nth-of-type(2) p", link: 'main a[href*="/docs/"]', pricing: "#pricing" };
const probes = {
  tagline: "[data-hero] p:nth-of-type(1)",
  subtext: "[data-hero] p:nth-of-type(2)",
  cta: "[data-hero] a",
  intro: "main > section:nth-of-type(2) p",
  link: places.link,
};

const browser = await chromium.launch({ channel: "msedge", headless: true });
for (const target of targets) {
  const [label, url] = target.split(/=(.*)/);
  for (const [view, { width, height, dpr }] of Object.entries(views)) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, locale: "ja-JP", reducedMotion: "reduce" });
    const page = await context.newPage();
    const fontRequests = [];
    page.on("request", (r) => /fonts\.g/.test(r.url()) && fontRequests.push(r.url()));
    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(3000);
    for (const [place, selector] of Object.entries(places)) {
      if (selector && (await page.locator(selector).count()) === 0) continue;
      if (selector) await page.locator(selector).first().evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 100, behavior: "instant" }));
      await page.waitForTimeout(2000);
      await page.screenshot({ path: `${out}/${label}-${view}-${place}.png` });
    }
    if (view === "pc") {
      let index = 0;
      for (const svg of await page.locator("main svg[viewBox]").all()) {
        const box = await svg.boundingBox();
        if (!box || box.width < 200 || !(await svg.locator("text").count())) continue;
        await svg.scrollIntoViewIfNeeded();
        await page.waitForTimeout(2500);
        await svg.screenshot({ path: `${out}/${label}-svg-${index++}.png` });
      }
      const cdp = await context.newCDPSession(page);
      await cdp.send("DOM.enable");
      await cdp.send("CSS.enable");
      const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
      const report = async (name, nodeId) => {
        const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
        console.log(label, name, fonts.map((f) => `${f.familyName}/${f.postScriptName}:${f.glyphCount}`).join(" "));
      };
      for (const [name, selector] of Object.entries(probes)) {
        const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
        if (nodeId) await report(name, nodeId);
      }
      const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "main svg text" });
      const svgFonts = new Set();
      for (const nodeId of nodeIds) {
        const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
        fonts.forEach((f) => svgFonts.add(f.familyName));
      }
      console.log(label, "svg families", [...svgFonts].join(", "));
    }
    console.log(label, view, "noto requests:", fontRequests.filter((u) => /noto/i.test(u)).length);
    await context.close();
  }
}
await browser.close();
