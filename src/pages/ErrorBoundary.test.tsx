import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createMemoryRouter, RouterProvider } from "react-router"
import ErrorBoundary from "./ErrorBoundary"

function ThrowError(): never {
  throw new Error("Boom!")
}

describe("ErrorBoundary", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it("renders error message and home link", () => {
    const router = createMemoryRouter(
      [
        {
          path: "/",
          element: <ThrowError />,
          errorElement: <ErrorBoundary />,
        },
      ],
      { initialEntries: ["/"] }
    )

    render(<RouterProvider router={router} />)

    expect(screen.getByText("Что-то пошло не так")).toBeInTheDocument()
    expect(screen.getByText("Boom!")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "На главную" })).toHaveAttribute(
      "href",
      "/"
    )
  })

  it("reloads page on button click", async () => {
    const user = userEvent.setup()
    const reloadSpy = vi.fn()
    Object.defineProperty(window, "location", {
      value: { reload: reloadSpy },
      writable: true,
    })

    const router = createMemoryRouter(
      [
        {
          path: "/",
          element: <ThrowError />,
          errorElement: <ErrorBoundary />,
        },
      ],
      { initialEntries: ["/"] }
    )

    render(<RouterProvider router={router} />)

    await user.click(screen.getByRole("button", { name: "Обновить страницу" }))
    expect(reloadSpy).toHaveBeenCalledTimes(1)
  })
})
