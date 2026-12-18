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
    const { params, selectedTags } = buildFetchNotesParams({
      filters,
      user,
      page: 3,
    })

    expect(selectedTags).toEqual([])
    expect(params.get("authorId")).toBe("1")
    expect(params.get("_sort")).toBe("-createdAt")
    expect(params.get("_page")).toBe("3")
    expect(params.get("_per_page")).toBe("2")
  })

  test("copies trimmed filters, keeps explicit sort and protects authorId", () => {
    filters.set("title:contains", "  hello  ")
    filters.set("_sort", "createdAt")
    filters.set("hidden", "false")
    filters.set("authorId", "other-user")
    filters.set("empty", "   ")

    const { params } = buildFetchNotesParams({
      filters,
      user,
      page: 1,
    })

    expect(params.get("title:contains")).toBe("hello")
    expect(params.get("_sort")).toBe("createdAt")
    expect(params.get("hidden")).toBe("false")
    expect(params.get("authorId")).toBe("1")
    expect(params.get("empty")).toBeNull()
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