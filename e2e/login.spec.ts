import { test, expect } from "@playwright/test"

test("existing user can login", async ({ page }) => {
  await page.goto("http://localhost:5173")

  await page.getByRole("link", { name: "Login" }).click()

  await expect(page.getByRole("heading", { name: "Login" })).toBeVisible()

  await page.getByPlaceholder("Email").fill("sav@email.com")
  await page.getByPlaceholder("Password").fill("1234560")
  await page.getByRole("button", { name: "Login" }).click()

  await expect(page.getByRole("link", { name: "Notes" })).toBeVisible()
  await expect(page).toHaveURL(/\/notes/)
})