import { beforeEach, describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter, Route, Routes } from "react-router"
import Layout from "./Layout"
import { useAuthStore } from "../stores/auth.state"
import type { User } from "../types"

const mockUser: User = {
  id: "1",
  email: "test@example.com",
  password: "secret",
}

function renderLayout() {
  return render(
    <MemoryRouter initialEntries={["/notes"]}>
      <Routes>
        <Route path="/login" element={<div>Login Page</div>} />
        <Route element={<Layout />}>
          <Route path="/notes" element={<div>Notes Content</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

describe("Layout", () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.setState({ user: null })
  })

  it("redirects to /login when user is not authenticated", () => {
    renderLayout()

    expect(screen.getByText("Login Page")).toBeInTheDocument()
    expect(screen.queryByText("Notes Content")).not.toBeInTheDocument()
  })

  it("renders header, outlet and logs out on button click", async () => {
    const user = userEvent.setup()
    useAuthStore.setState({ user: mockUser })

    renderLayout()

    expect(screen.getByRole("link", { name: "Notes" })).toHaveAttribute(
      "href",
      "/notes"
    )
    expect(screen.getByText("Notes Content")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Logout" }))

    expect(useAuthStore.getState().user).toBeNull()
    expect(screen.getByText("Login Page")).toBeInTheDocument()
  })
})
