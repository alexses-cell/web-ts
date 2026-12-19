import { beforeEach, describe, expect, it } from "vitest"
import { useThemeStore } from "./theme.state"

describe("useThemeStore", () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove("dark")
    useThemeStore.setState({ theme: "light" })
  })

  it("toggles theme between light and dark and updates html class", () => {
    useThemeStore.getState().toggleTheme()

    expect(useThemeStore.getState().theme).toBe("dark")
    expect(document.documentElement.classList.contains("dark")).toBe(true)

    useThemeStore.getState().toggleTheme()

    expect(useThemeStore.getState().theme).toBe("light")
    expect(document.documentElement.classList.contains("dark")).toBe(false)
  })
})
