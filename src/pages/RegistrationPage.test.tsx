import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter, Route, Routes } from "react-router"
import RegistrationPage from "./RegistrationPage"
import { useAuthStore } from "../stores/auth.state"
import * as api from "../api"
import type { User } from "../types"

vi.mock("../api", () => ({
  registerUser: vi.fn(),
}))

const mockUser: User = {
  id: "2",
  email: "new@example.com",
  password: "password123",
}

function renderRegistrationPage() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/registration"]}>
        <Routes>
          <Route path="/registration" element={<RegistrationPage />} />
          <Route path="/notes" element={<div>Notes Page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe("RegistrationPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    useAuthStore.setState({ user: null })
  })

  it("shows validation error when passwords do not match", async () => {
    const user = userEvent.setup()
    renderRegistrationPage()

    await user.type(screen.getByPlaceholderText("Email"), "new@example.com")
    await user.type(screen.getByPlaceholderText("Password"), "password123")
    await user.type(
      screen.getByPlaceholderText("Confirm Password"),
      "different"
    )

    expect(await screen.findByText("Пароли не совпадают")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Register" })).toBeDisabled()
  })

  it("registers user and navigates to /notes on success", async () => {
    const user = userEvent.setup()
    vi.mocked(api.registerUser).mockResolvedValueOnce(mockUser)

    renderRegistrationPage()

    await user.type(screen.getByPlaceholderText("Email"), "new@example.com")
    await user.type(screen.getByPlaceholderText("Password"), "password123")
    await user.type(
      screen.getByPlaceholderText("Confirm Password"),
      "password123"
    )

    await user.click(screen.getByRole("button", { name: "Register" }))

    expect(api.registerUser).toHaveBeenCalledWith(
      { email: "new@example.com", password: "password123" },
      expect.anything()
    )
    expect(await screen.findByText("Notes Page")).toBeInTheDocument()
    expect(useAuthStore.getState().user).toEqual(mockUser)
  })

  it("shows server error under email field when registration fails", async () => {
    const user = userEvent.setup()
    vi.mocked(api.registerUser).mockRejectedValueOnce(
      new Error("Пользователь с таким email уже существует")
    )

    renderRegistrationPage()

    await user.type(screen.getByPlaceholderText("Email"), "exists@example.com")
    await user.type(screen.getByPlaceholderText("Password"), "password123")
    await user.type(
      screen.getByPlaceholderText("Confirm Password"),
      "password123"
    )
    await user.click(screen.getByRole("button", { name: "Register" }))

    expect(
      await screen.findByText("Пользователь с таким email уже существует")
    ).toBeInTheDocument()
  })
})
