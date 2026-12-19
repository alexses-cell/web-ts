import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter, Route, Routes } from "react-router"
import ChangeNotePage from "./ChangeNotePage"
import { useToastStore } from "../stores/toast.state"
import * as api from "../api"
import type { Note } from "../types"

vi.mock("../api", () => ({
  fetchNote: vi.fn(),
  updateNote: vi.fn(),
}))

const mockNote: Note = {
  id: "10",
  authorId: "1",
  title: "Old Title",
  content: "Old Content",
  createdAt: new Date("2026-01-15T12:00:00.000Z"),
  hidden: false,
  tags: ["react"],
}

function renderChangeNotePage(id = "10") {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/notes/${id}/change`]}>
        <Routes>
          <Route path="/notes/:id/change" element={<ChangeNotePage />} />
          <Route path="/notes" element={<div>Notes List Page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe("ChangeNotePage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useToastStore.setState({ toasts: [] })
  })

  it("loads note, updates it and navigates to /notes", async () => {
    const user = userEvent.setup()
    vi.mocked(api.fetchNote).mockResolvedValueOnce(mockNote)
    vi.mocked(api.updateNote).mockResolvedValueOnce({
      ...mockNote,
      title: "Updated Title",
    })

    renderChangeNotePage("10")

    const titleInput = await screen.findByDisplayValue("Old Title")
    await user.clear(titleInput)
    await user.type(titleInput, "Updated Title")
    await user.click(screen.getByRole("button", { name: "Save note" }))

    expect(api.updateNote).toHaveBeenCalledWith(
      {
        id: "10",
        title: "Updated Title",
        content: "Old Content",
        hidden: false,
        tags: ["react"],
      },
      expect.anything()
    )
    expect(await screen.findByText("Notes List Page")).toBeInTheDocument()
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe(
      'Заметка "Updated Title" обновлена'
    )
  })

  it("renders error message when loading note fails", async () => {
    vi.mocked(api.fetchNote).mockRejectedValueOnce(new Error("Fetch failed"))

    renderChangeNotePage("10")

    expect(await screen.findByText("Fetch failed")).toBeInTheDocument()
  })
})
