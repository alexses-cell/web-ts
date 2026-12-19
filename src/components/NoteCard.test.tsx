import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import NoteCard from "./NoteCard"
import { useFavoritesStore } from "../stores/favorites.state"
import { useToastStore } from "../stores/toast.state"
import type { Note } from "../types"

const makeNote = (overrides: Partial<Note> = {}): Note => ({
  id: "1",
  title: "Test Note",
  content: "Test content",
  createdAt: new Date("2026-01-15T12:00:00.000Z"),
  authorId: "1",
  hidden: false,
  tags: ["react", "vitest"],
  ...overrides,
})

function renderCard(note = makeNote(), onDelete = vi.fn()) {
  render(
    <MemoryRouter>
      <NoteCard note={note} onDelete={onDelete} />
    </MemoryRouter>
  )
  return { onDelete }
}

describe("NoteCard", () => {
  beforeEach(() => {
    useFavoritesStore.setState({ noteIds: [] })
    useToastStore.setState({ toasts: [] })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("renders title, date, tags and Edit link", () => {
    const note = makeNote()
    renderCard(note)

    expect(screen.getByText("Test Note")).toBeInTheDocument()
    expect(screen.getByText(/15\.01\.2026/)).toBeInTheDocument()
    expect(screen.getByText("react")).toBeInTheDocument()
    expect(screen.getByText("vitest")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute(
      "href",
      "/notes/1/change"
    )
  })

  it("calls onDelete with note id when Delete is clicked", async () => {
    const user = userEvent.setup()
    const { onDelete } = renderCard()

    await user.click(screen.getByRole("button", { name: "Delete" }))

    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledWith("1")
  })

  it("toggles favorite state and adds a toast notification", async () => {
    const user = userEvent.setup()
    renderCard()

    const starBtn = screen.getByTestId("favorite-btn-1")
    await user.click(starBtn)

    expect(useFavoritesStore.getState().noteIds).toContain("1")
    expect(starBtn).toHaveTextContent("⭐")
    expect(starBtn).toHaveAttribute("aria-label", "Удалить из избранного")
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe(
      'Заметка "Test Note" добавлена в избранное'
    )

    await user.click(starBtn)

    expect(useFavoritesStore.getState().noteIds).not.toContain("1")
    expect(starBtn).toHaveTextContent("☆")
    expect(starBtn).toHaveAttribute("aria-label", "Добавить в избранное")
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe(
      'Заметка "Test Note" удалена из избранного'
    )
  })

  it("applies dimmed style when note is hidden", () => {
    const { container } = render(
      <MemoryRouter>
        <NoteCard note={makeNote({ hidden: true })} onDelete={vi.fn()} />
      </MemoryRouter>
    )

    expect(container.firstChild).toHaveClass("opacity-60")
  })
})
