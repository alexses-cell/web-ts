import { beforeEach, describe, expect, test } from "vitest"
import { buildFetchNotesParams } from "./api"
import type { User } from "./types"

describe("buildFetchNotesParams", () => {
  let filters: URLSearchParams
  let user: User

  beforeEach(() => {
    filters = new URLSearchParams()
    user = {
      id: "1",
      email: "test@example.com",
      password: "secret",
    }
  })

  test("sets authorId, default sort, _page and _per_page when no tags selected", () => {
    const { params, selectedTags, perPage } = buildFetchNotesParams({
      filters,
      user,
      page: 3,
    })

    expect(selectedTags).toEqual([])
    expect(perPage).toBe(2)
    expect(params.get("authorId")).toBe("1")
    expect(params.get("_sort")).toBe("-createdAt")
    expect(params.get("_page")).toBe("3")
    expect(params.get("_per_page")).toBe("2")
  })

  test("applies _where search, show_hidden, _sort and per_page", () => {
    filters.set("search", "  hello  ")
    filters.set("_sort", "createdAt")
    filters.set("show_hidden", "false")
    filters.set("per_page", "10")
    filters.set("authorId", "other-user")

    const { params, perPage } = buildFetchNotesParams({
      filters,
      user,
      page: 1,
    })

    expect(perPage).toBe(10)
    expect(params.get("_per_page")).toBe("10")
    expect(params.get("_sort")).toBe("createdAt")
    expect(params.get("hidden")).toBe("false")
    expect(params.get("authorId")).toBe("1")
    expect(JSON.parse(params.get("_where")!)).toEqual({
      or: [
        { content: { contains: "hello" } },
        { title: { contains: "hello" } },
      ],
    })
  })

  test("extracts and removes tags, skipping pagination params", () => {
    filters.append("tags", "react")
    filters.append("tags", "vitest")

    const { params, selectedTags } = buildFetchNotesParams({
      filters,
      user,
      page: 2,
    })

    expect(selectedTags).toEqual(["react", "vitest"])
    expect(params.getAll("tags")).toEqual([])
    expect(params.get("authorId")).toBe("1")
    expect(params.get("_sort")).toBe("-createdAt")
    expect(params.get("_page")).toBeNull()
    expect(params.get("_per_page")).toBeNull()
  })
})