import { useState } from "react"
import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import NoteFilterForm from "./NoteFilterForm"

function Wrapper({
  initial = "",
  availableTags = ["react", "vitest", "ts"],
}: {
  initial?: string
  availableTags?: string[]
}) {
  const [filters, setFilters] = useState(() => new URLSearchParams(initial))

  return (
    <>
      <NoteFilterForm
        availableTags={availableTags}
        filters={filters}
        setFilters={setFilters}
      />
      <div data-testid="query">{filters.toString()}</div>
    </>
  )
}

describe("NoteFilterForm", () => {
  it("updates search param and deletes it when cleared", async () => {
    const user = userEvent.setup()
    render(<Wrapper />)

    const searchInput = screen.getByPlaceholderText("Search")
    await user.type(searchInput, "hello")
    expect(screen.getByTestId("query")).toHaveTextContent("search=hello")

    await user.clear(searchInput)
    expect(screen.getByTestId("query").textContent).toBe("")
  })

  it("toggles show_hidden checkbox", async () => {
    const user = userEvent.setup()
    render(<Wrapper />)

    const checkbox = screen.getByLabelText("Show Hidden")
    expect(checkbox).toBeChecked()

    await user.click(checkbox)
    expect(checkbox).not.toBeChecked()
    expect(screen.getByTestId("query")).toHaveTextContent("show_hidden=false")

    await user.click(checkbox)
    expect(screen.getByTestId("query").textContent).not.toContain("show_hidden")
  })

  it("changes per_page select", async () => {
    const user = userEvent.setup()
    render(<Wrapper />)

    const perPageSelect = screen.getByLabelText("Per Page:")
    await user.selectOptions(perPageSelect, "10")

    expect(screen.getByTestId("query")).toHaveTextContent("per_page=10")
  })

  it("opens tags dropdown, filters, selects and clears tags", async () => {
    const user = userEvent.setup()
    render(<Wrapper availableTags={["react", "vitest", "ts"]} />)

    const tagInput = screen.getByPlaceholderText("Tags")
    await user.click(tagInput)

    expect(screen.getByRole("button", { name: "All" })).toBeInTheDocument()

    await user.type(tagInput, "vi")
    expect(screen.getByRole("button", { name: "vitest" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "react" })).not.toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "vitest" }))
    expect(screen.getByTestId("query")).toHaveTextContent("tags=vitest")

    // Очистка по кнопке All
    await user.click(screen.getByRole("button", { name: "All" }))
    expect(screen.getByTestId("query").textContent).toBe("")
  })

  it("shows empty message when no tags match query and closes on outside click", async () => {
    const user = userEvent.setup()
    render(<Wrapper availableTags={["react"]} />)

    const tagInput = screen.getByPlaceholderText("Tags")
    await user.click(tagInput)
    await user.type(tagInput, "zzz")

    expect(screen.getByText("Теги не найдены")).toBeInTheDocument()

    await user.click(document.body)
    expect(screen.queryByText("Теги не найдены")).not.toBeInTheDocument()
  })
})