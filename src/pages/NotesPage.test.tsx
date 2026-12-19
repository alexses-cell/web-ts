import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter } from "react-router"
import NotesPage from "./NotesPage"
import { useAuthStore } from "../stores/auth.state"
import { useToastStore } from "../stores/toast.state"
import * as api from "../api"
import type { Note, User } from "../types"

vi.mock("../api", () => ({
  fetchNotes: vi.fn(),
  fetchTags: vi.fn(),
  deleteNote: vi.fn(),
}))

vi.mock("../components/NotesList", () => ({
  default: ({
    notes,
    onDelete,
  }: {
    notes: Note[]
    onDelete: (id: string) => void
  }) => (
    <div>
      {notes.map((n) => (
        <div key={n.id}>
          <span>{n.title}</span>
          <button type="button" onClick={() => onDelete(n.id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  ),
}))

const mockUser: User = {
  id: "1",
  email: "test@example.com",
  password: "secret",
}

const mockNote: Note = {
  id: "1",
  authorId: "1",
  title: "First Note",
  content: "Body",
  createdAt: new Date("2026-01-15T12:00:00.000Z"),
  hidden: false,
  tags: ["react"],
}

function renderNotesPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/notes"]}>
        <NotesPage />
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe("NotesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({ user: mockUser })
    useToastStore.setState({ toasts: [] })
    vi.mocked(api.fetchTags).mockResolvedValue(["react"])
    vi.mocked(api.fetchNotes)
      .mockResolvedValueOnce({
        data: [mockNote],
        first: 1,
        last: 1,
        prev: null,
        next: null,
        items: 1,
        pages: 1,
      })
      .mockResolvedValue({
        data: [],
        first: 1,
        last: 1,
        prev: null,
        next: null,
        items: 0,
        pages: 1,
      })
  })

  it("renders create link and fetched notes", async () => {
    renderNotesPage()

    expect(
      screen.getByRole("link", { name: "+ Create Note" })
    ).toHaveAttribute("href", "/notes/new")
    expect(await screen.findByText("First Note")).toBeInTheDocument()
  })

  it("deletes note optimistically and adds a toast", async () => {
    const user = userEvent.setup()
    vi.mocked(api.deleteNote).mockResolvedValueOnce(undefined)

    renderNotesPage()

    expect(await screen.findByText("First Note")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Delete" }))

    expect(api.deleteNote).toHaveBeenCalledWith("1", expect.anything())
    await waitFor(() => {
      expect(screen.queryByText("First Note")).not.toBeInTheDocument()
    })
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe(
      'Заметка "First Note" удалена'
    )
  })
})
