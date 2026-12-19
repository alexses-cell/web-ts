import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter, Route, Routes } from "react-router"
import LoginPage from "./LoginPage"
import { useAuthStore } from "../stores/auth.state"
import * as api from "../api"
import type { User } from "../types"

vi.mock("../api", () => ({
  loginUser: vi.fn(),
}))

const mockUser: User = {
  id: "1",
  email: "test@example.com",
  password: "secret",
}

function renderLoginPage() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/notes" element={<div>Notes Page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    useAuthStore.setState({ user: null })
  })

  it("logs in user and navigates to /notes on success", async () => {
    const user = userEvent.setup()
    vi.mocked(api.loginUser).mockResolvedValueOnce(mockUser)

    renderLoginPage()

    const submitBtn = screen.getByRole("button", { name: "Login" })
    expect(submitBtn).toBeDisabled()

    await user.type(screen.getByPlaceholderText("Email"), "test@example.com")
    await user.type(screen.getByPlaceholderText("Password"), "secret")

    expect(submitBtn).toBeEnabled()
    await user.click(submitBtn)

    expect(api.loginUser).toHaveBeenCalledWith(
      { email: "test@example.com", password: "secret" },
      expect.anything()
    )
    expect(await screen.findByText("Notes Page")).toBeInTheDocument()
    expect(useAuthStore.getState().user).toEqual(mockUser)
  })

  it("shows error message when login fails and clears it on input", async () => {
    const user = userEvent.setup()
    vi.mocked(api.loginUser).mockRejectedValueOnce(
      new Error("Неверный email или пароль")
    )

    renderLoginPage()

    const emailInput = screen.getByPlaceholderText("Email")
    await user.type(emailInput, "wrong@example.com")
    await user.type(screen.getByPlaceholderText("Password"), "wrong")
    await user.click(screen.getByRole("button", { name: "Login" }))

    expect(
      await screen.findByText("Неверный email или пароль")
    ).toBeInTheDocument()

    await user.type(emailInput, "a")
    expect(
      screen.queryByText("Неверный email или пароль")
    ).not.toBeInTheDocument()
  })
})
