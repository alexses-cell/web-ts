import { test, expect } from "@playwright/test"

test("registers a new user and redirects to /notes", async ({ page }) => {
  const uniqueEmail = `test_${Date.now()}@example.com`

  await page.goto("http://localhost:5173/registration")
  await page.getByPlaceholder("Email").fill(uniqueEmail)
  await page.getByPlaceholder("Password", { exact: true }).fill("123456")
  await page.getByPlaceholder("Confirm Password", { exact: true }).fill("123456")
  await page.getByRole("button", { name: "Register" }).click()

  await expect(page.getByRole("link", { name: "Notes" })).toBeVisible()
  await expect(page).toHaveURL(/\/notes/)
})
