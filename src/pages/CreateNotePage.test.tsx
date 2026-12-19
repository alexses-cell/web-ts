import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter, Route, Routes } from "react-router"
import CreateNotePage from "./CreateNotePage"
import { useAuthStore } from "../stores/auth.state"
import { useToastStore } from "../stores/toast.state"
import * as api from "../api"
import type { Note, User } from "../types"

vi.mock("../api", () => ({
  createNote: vi.fn(),
}))

const mockUser: User = {
  id: "1",
  email: "test@example.com",
  password: "secret",
}

function renderCreateNotePage() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/notes/new"]}>
        <Routes>
          <Route path="/notes/new" element={<CreateNotePage />} />
          <Route path="/notes" element={<div>Notes List Page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe("CreateNotePage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({ user: mockUser })
    useToastStore.setState({ toasts: [] })
  })

  it("validates title and max tags count", async () => {
    const user = userEvent.setup()
    renderCreateNotePage()

    const titleInput = screen.getByPlaceholderText("Title")
    await user.click(titleInput)
    await user.tab()
    expect(await screen.findByText("Title is required")).toBeInTheDocument()

    const tagsInput = screen.getByPlaceholderText("Tags")
    await user.type(tagsInput, "a, b, c, d, e, f")
    await user.tab()
    expect(
      await screen.findByText("You can only add 5 tags")
    ).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Save note" })).toBeDisabled()
  })

  it("creates note, shows toast and navigates to /notes", async () => {
    const user = userEvent.setup()
    vi.mocked(api.createNote).mockResolvedValueOnce({
      id: "99",
      authorId: "1",
      title: "New Note",
      content: "Hello",
      createdAt: new Date(),
      hidden: true,
      tags: ["one", "two"],
    } as Note)

    renderCreateNotePage()

    await user.type(screen.getByPlaceholderText("Title"), "New Note")
    await user.type(screen.getByPlaceholderText("Content"), "Hello")
    await user.type(screen.getByPlaceholderText("Tags"), "one, two")
    await user.click(screen.getByLabelText("Hidden"))
    await user.tab()

    await user.click(screen.getByRole("button", { name: "Save note" }))

    expect(api.createNote).toHaveBeenCalledWith(
      expect.objectContaining({
        authorId: "1",
        title: "New Note",
        content: "Hello",
        hidden: true,
        tags: ["one", "two"],
      }),
      expect.anything()
    )
    expect(await screen.findByText("Notes List Page")).toBeInTheDocument()
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe(
      'Заметка "New Note" создана'
    )
  })
})
