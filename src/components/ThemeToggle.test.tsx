import { beforeEach, describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import ThemeToggle from "./ThemeToggle"
import { useThemeStore } from "../stores/theme.state"

describe("ThemeToggle", () => {
  beforeEach(() => {
    useThemeStore.setState({ theme: "light" })
    document.documentElement.classList.remove("dark")
  })

  it("toggles theme label and store value on click", async () => {
    const user = userEvent.setup()
    render(<ThemeToggle />)

    const button = screen.getByRole("button", { name: "🌙 Dark" })
    await user.click(button)

    expect(useThemeStore.getState().theme).toBe("dark")
    expect(screen.getByRole("button", { name: "☀️ Light" })).toBeInTheDocument()
    expect(document.documentElement).toHaveClass("dark")

    await user.click(screen.getByRole("button", { name: "☀️ Light" }))

    expect(useThemeStore.getState().theme).toBe("light")
    expect(screen.getByRole("button", { name: "🌙 Dark" })).toBeInTheDocument()
    expect(document.documentElement).not.toHaveClass("dark")
  })
})