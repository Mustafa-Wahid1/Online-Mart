import { expect, test, type Page } from "@playwright/test";

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("Passw0rd!");
  await page.getByRole("button", { name: "Log in" }).click();
}

test("customer shops, checks out and pays", async ({ page }) => {
  await login(page, "customer@onlinemart.test");
  await expect(page.getByRole("button", { name: "Account menu" })).toBeVisible();
  await page.goto("/shop");
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await page.goto("/cart");
  await page.getByRole("link", { name: "Proceed to checkout" }).click();
  await page.getByRole("button", { name: /Pickup/ }).click();
  await page.getByText("Today 18:00").click();
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByRole("heading", { name: "Pay with card" })).toBeVisible();
  await page.getByRole("button", { name: /^Pay £/ }).click();
  await expect(page.getByRole("heading", { name: "Payment received" })).toBeVisible();
});

test("customer cancels a confirmed order", async ({ page }) => {
  await login(page, "customer@onlinemart.test");
  await page.goto("/orders/2");
  await page.getByRole("button", { name: "Cancel order" }).click();
  await page.getByRole("button", { name: "Confirm cancellation" }).click();
  await expect(page.getByText(/Refund in progress|was cancelled/).first()).toBeVisible();
});

test("admin moves an order forward", async ({ page }) => {
  await login(page, "admin@onlinemart.test");
  await expect(page).toHaveURL(/\/admin\/orders/);
  await page.getByRole("button", { name: "Processing" }).first().click();
  await expect(page.getByText("Processing").first()).toBeVisible();
});

test("customers cannot open the admin area", async ({ page }) => {
  await login(page, "customer@onlinemart.test");
  await page.goto("/admin/orders");
  await expect(page.getByText("You don’t have access to this page")).toBeVisible();
});
