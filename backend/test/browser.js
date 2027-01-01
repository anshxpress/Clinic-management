const { chromium } = require("playwright-core");
const express = require("express");
const path = require("node:path");
const fs = require("node:fs");
const assert = require("node:assert/strict");
module.exports = async function browserFlow(api) {
  const staticApp = express(),
    dist = path.resolve(__dirname, "../../frontend/dist");
  staticApp.use(express.static(dist));
  staticApp.get("*", (_, res) => res.sendFile(path.join(dist, "index.html")));
  const server = staticApp.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const base = "http://127.0.0.1:" + server.address().port;
  let browser, page;
  const output = path.resolve(__dirname, "../node_modules/.cache/clinic");
  fs.mkdirSync(output, { recursive: true });
  try {
    browser = await chromium.launch({
      channel: process.env.TEST_BROWSER || "chrome",
      headless: true,
    });
    page = await browser.newPage({ viewport: { width: 1380, height: 900 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("dialog", (d) => d.accept());
    page.setDefaultTimeout(7000);
    await page.route("**/*", async (route) => {
      const req = route.request(),
        u = new URL(req.url());
      if (u.origin === base) return route.continue();
      if (u.origin !== "http://localhost:4000") return route.abort();
      const headers = {
        "access-control-allow-origin": base,
        "access-control-allow-methods": "GET,PUT,POST,PATCH,DELETE,OPTIONS",
        "access-control-allow-headers":
          "Content-Type,Authorization,x-access-token",
      };
      if (req.method() === "OPTIONS")
        return route.fulfill({ status: 204, headers });
      const response = await route.fetch({
        url: api + u.pathname + u.search,
        maxRedirects: 0,
      });
      if (response.status() >= 400)
        console.log("UI request failed", u.pathname, response.status());
      return route.fulfill({
        response,
        headers: { ...response.headers(), ...headers },
      });
    });
    const goto = (slug) =>
      page.goto(base + slug, { waitUntil: "domcontentloaded" });
    const button = (name) => page.getByRole("button", { name, exact: true });
    const field = (name) => page.locator('[name="' + name + '"]').first();
    const snap = (name) =>
      page.screenshot({ path: path.join(output, name + ".png") });
    await goto("/book-appointment");
    await field("patientName").fill("Browser Sample");
    await field("mobile").fill("9000000003");
    await field("date").fill("2031-02-11");
    await page.getByLabel("Appointment time").selectOption("09:00 to 09:30");
    await page.locator('.appoinment_form button[type="submit"]').click();
    await page.getByText(/Appointment booked successfully/i).waitFor();
    await goto("/login");
    await page.getByPlaceholder("Enter email or username").fill("admin");
    await page
      .getByPlaceholder("Enter password")
      .fill(process.env.INIT_ADMIN_PASSWORD);
    await page.locator('.sign_up_form button[type="submit"]').click();
    await page.waitForURL("**/admin-dashboard");
    await page.getByText("Net collections", { exact: true }).waitFor();
    await snap("dashboard");
    await goto("/clinic/catalog");
    await button("Diagnostic tests").click();
    await field("name").fill("Demo Test");
    await field("price").fill("155.50");
    await button("Add to catalog").click();
    await page.getByRole("cell", { name: "Demo Test", exact: true }).waitFor();
    await snap("catalog");
    await goto("/appointments");
    await page.locator('input[type="date"]').first().fill("2031-02-11");
    await page.getByText("Browser Sample", { exact: true }).first().click();
    await button("Confirm as new patient").click();
    await page
      .locator(".clinic .pill")
      .filter({ hasText: "Confirmed" })
      .waitFor();
    await field("diagnosis").fill("Synthetic visit");
    await button("Save notes").click();
    await field("test_name").fill("Demo Test");
    await page
      .locator("article")
      .filter({ hasText: "Diagnostic tests" })
      .getByRole("button", { name: "Add", exact: true })
      .click();
    await page.getByRole("button", { name: /Select test/ }).click();
    await button("Add charge").click();
    await page.getByRole("button", { name: /Issue invoice.*155.50/ }).click();
    await button("Print bill").waitFor();
    await field("amount").fill("155.50");
    await button("Record payment").click();
    await page.locator(".pill").filter({ hasText: "Paid" }).waitFor();
    await page.reload();
    await page.getByText("Paid", { exact: true }).first().waitFor();
    await button("Print bill").scrollIntoViewIfNeeded();
    const visitPath = new URL(page.url()).pathname;
    await snap("invoice");
    const download = page.waitForEvent("download");
    await button("Prescription PDF").click();
    assert.match((await download).suggestedFilename(), /\.pdf$/);
    await goto("/clinic/lab");
    await page.getByRole("cell", { name: "Demo Test", exact: true }).waitFor();
    await goto("/statsreports");
    await page.getByText("Net collections", { exact: true }).waitFor();
    await page.setViewportSize({ width: 390, height: 845 });
    await goto("/clinic/catalog");
    await button("Diagnostic tests").click();
    await page
      .locator('td[data-label="Item"]')
      .filter({ hasText: "Demo Test" })
      .waitFor();
    await snap("mobile");
    await button("Open clinic menu").click();
    await page
      .locator("dialog[open]")
      .getByRole("link", { name: "Dashboard", exact: true })
      .click();
    await page.getByText("Net collections", { exact: true }).waitFor();
    assert.equal(await page.locator("dialog[open]").count(), 0);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      "Mobile overflow",
    );
    if (process.env.TEST_RESPONSIVE === "1")
      await require("./responsive")(page, goto, snap, visitPath);
    assert.deepEqual(errors, []);
  } catch (e) {
    if (page) {
      console.log(
        "Browser at",
        page.url(),
        (await page.locator("body").innerText()).slice(-1300),
      );
      await page
        .screenshot({ path: path.join(output, "failed.png") })
        .catch(() => {});
    }
    throw e;
  } finally {
    await browser?.close();
    server.close();
  }
};
