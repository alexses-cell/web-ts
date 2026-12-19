import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import NotFoundPage from "./NotFoundPage"

describe("NotFoundPage", () => {
  it("renders 404 message and link to home", () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    )

    expect(screen.getByText("404")).toBeInTheDocument()
    expect(screen.getByText("Страница не найдена")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "На главную" })).toHaveAttribute(
      "href",
      "/"
    )
  })
})
