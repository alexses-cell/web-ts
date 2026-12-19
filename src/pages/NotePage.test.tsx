import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter, Route, Routes } from "react-router"
import NotePage from "./NotePage"
import * as api from "../api"
import type { Note } from "../types"

vi.mock("../api", () => ({
  fetchNote: vi.fn(),
}))

const mockNote: Note = {
  id: "42",
  authorId: "1",
  title: "My Note",
  content: "Note body text",
  createdAt: new Date("2026-01-15T12:00:00.000Z"),
  hidden: true,
  tags: ["react", "vitest"],
}

function renderNotePage(id = "42") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/notes/${id}`]}>
        <Routes>
          <Route path="/notes/:id" element={<NotePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe("NotePage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders note details, tags, hidden badge and Edit link", async () => {
    vi.mocked(api.fetchNote).mockResolvedValueOnce(mockNote)

    renderNotePage("42")

    expect(await screen.findByText("My Note")).toBeInTheDocument()
    expect(screen.getByText("Note body text")).toBeInTheDocument()
    expect(screen.getByText("Hidden")).toBeInTheDocument()
    expect(screen.getByText("#react")).toBeInTheDocument()
    expect(screen.getByText("#vitest")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute(
      "href",
      "/notes/42/change"
    )
  })

  it("renders error message when fetch fails", async () => {
    vi.mocked(api.fetchNote).mockRejectedValueOnce(new Error("Load error"))

    renderNotePage("42")

    expect(await screen.findByText("Load error")).toBeInTheDocument()
  })
})
