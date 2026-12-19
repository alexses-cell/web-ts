import { test, expect } from "@playwright/test"

test("logs in and creates a new note", async ({ page }) => {
  const title = `E2E Note ${Date.now()}`

  await page.goto("http://localhost:5173/login")
  await page.getByPlaceholder("Email").fill("sav@email.com")
  await page.getByPlaceholder("Password").fill("1234560")
  await page.getByRole("button", { name: "Login" }).click()
  await expect(page).toHaveURL(/\/notes/)


  await page.getByRole("link", { name: /create|new/i }).click()
  await page.getByPlaceholder("Title").fill(title)
  await page.getByPlaceholder("Content").fill("Created by Playwright")
  await page.getByRole("button", { name: /create|save/i }).click()


  await expect(page).toHaveURL(/\/notes/)
  await expect(page.getByRole("heading", { name: title })).toBeVisible()
})
