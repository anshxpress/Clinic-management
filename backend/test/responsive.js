const assert = require("node:assert/strict");

module.exports = async function responsive(page, goto, snap, visitPath) {
  const paths = await page
    .locator(".clinic-sidebar nav a")
    .evaluateAll((nodes) => nodes.map((a) => a.pathname));
  paths.push(
    visitPath,
    "/admin-patient-details/1",
    "/settings/history",
    "/settings/create",
    "/settings/edit/1",
  );
  const widths = [320, 390, 768, 844, 1023, 1024, 1366, 1920];
  await page.setViewportSize({ width: 1023, height: 720 });
  await page.getByRole("button", { name: "Open clinic menu" }).click();
  await page.locator("#clinic-menu[open]").waitFor();
  await page.setViewportSize({ width: 1024, height: 720 });
  await page.locator("#clinic-menu").waitFor({ state: "hidden" });
  const issues = [];
  const check = async (path, width) => {
    await page.setViewportSize({
      width,
      height: width === 844 ? 390 : width < 600 ? 800 : 900,
    });
    await page.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r())),
        ),
    );
    const problem = await page.evaluate(() => {
      const rect = (el) => el.getBoundingClientRect();
      const content = document.querySelector(".admin-main");
      const nav = document.querySelector(".clinic-sidebar");
      const open = document.querySelector(".admin-menu");
      if (!content || !nav || !open) return "Missing layout";
      if (document.documentElement.scrollWidth > innerWidth + 1)
        return "Document overflow";
      if (
        rect(nav).width > 0 !== innerWidth >= 1024 ||
        rect(open).width > 0 !== innerWidth < 1024
      )
        return "Incorrect menu";
      if (rect(nav).right > rect(content).left + 1)
        return "Navigation overlaps content";
      if (
        rect(content).top <
        rect(document.querySelector(".admin-header")).bottom - 1
      )
        return "Header overlap";
      for (const dialog of content.querySelectorAll(
        ".fixed.inset-0 > div, .modal-content",
      )) {
        const b = rect(dialog);
        if (
          b.width &&
          (b.top < -1 ||
            b.bottom > innerHeight + 1 ||
            b.left < -1 ||
            b.right > innerWidth + 1)
        )
          return "Dialog outside viewport";
      }
      for (const table of content.querySelectorAll("table[data-records]")) {
        if (
          rect(content).width <= 800 &&
          table.parentElement.scrollWidth > table.parentElement.clientWidth + 1
        )
          return "Record cards overflow";
      }
      const clipped = [
        ...content.querySelectorAll(
          "div,section,article,input,select,button,table,form,h1,h2",
        ),
      ].find((el) => {
        const b = rect(el);
        if (
          !b.width ||
          el.closest(
            ".scroll,.overflow-x-auto,.table-responsive,.fixed,.modal-content, .recharts-wrapper",
          )
        )
          return false;
        return b.right > innerWidth + 1 || b.left < -1;
      });
      if (clipped)
        return (
          clipped.tagName + "." + clipped.className + " extends past viewport"
        );
    });
    if (problem) issues.push([path, width, problem]);
  };
  for (const path of paths) {
    await goto(path);
    await page.locator(".admin-main").waitFor();
    await page.waitForLoadState("networkidle");
    assert.equal(new URL(page.url()).pathname, path);
    if (path === "/appointments")
      await page.locator("input[type=date]").first().fill("2031-02-11");
    for (const width of widths) {
      await check(path, width);
      if (
        [390, 1366].includes(width) &&
        [
          "/patients",
          "/appointments",
          "/admin-dashboard",
          "/statsreports",
          "/clinic/catalog",
          visitPath,
        ].includes(path)
      )
        await snap(path.replaceAll("/", "-") + width);
    }
    const create = page
      .locator(".admin-panel:not(.admin-form) .admin-toolbar button")
      .first();
    if (await create.count()) {
      await create.click();
      await page.locator(".admin-main form").first().waitFor();
      for (const width of [320, 768, 844, 1024])
        await check(path + " form", width);
    }
    if (path === "/admin-dashboard") {
      await page
        .locator(".overview")
        .getByRole("button", { name: "Edit", exact: true })
        .click();
      for (const width of [320, 844])
        await check("doctor profile dialog", width);
      await page.getByRole("button", { name: "Cancel", exact: true }).click();
    }
    if (path === "/statsreports") {
      for (const name of ["Appointments", "Collections", "Peak Hours"]) {
        await page
          .locator(".report-controls")
          .getByRole("button", { name, exact: true })
          .click();
        await page
          .locator('.report-controls button[aria-pressed="true"]')
          .filter({ hasText: name })
          .waitFor();
        for (const width of [320, 768, 1366])
          await check(path + " " + name, width);
      }
    }
  }
  console.log("Checked", paths.length, "admin routes at", widths.join(", "));
  assert.deepEqual(issues, []);
};
