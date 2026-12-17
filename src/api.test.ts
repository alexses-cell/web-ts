import { beforeEach, describe, expect, test } from "vitest"
import { buildFetchNotesParams } from "./api"
import type { NoteFilters } from "./types"

describe("buildFetchNotesParams", () => {
  let filters: NoteFilters

  beforeEach(() => {
    filters = {}
  })

  test("sets _page and defaults _per_page to 2 when no tags selected", () => {
    const { params, selectedTags } = buildFetchNotesParams({
      filters,
      page: 3,
    })

    expect(selectedTags).toEqual([])
    expect(params.get("_page")).toBe("3")
    expect(params.get("_per_page")).toBe("2")
  })

  test("applies filter functions to params", () => {
    filters = {
      authorId: (p) => p.set("authorId", "1"),
      sort: (p) => p.set("_sort", "-createdAt"),
    }

    const { params } = buildFetchNotesParams({
      filters,
      page: 1,
    })

    expect(params.get("authorId")).toBe("1")
    expect(params.get("_sort")).toBe("-createdAt")
  })

  test("extracts and removes tags, skipping pagination params", () => {
    filters = {
      tags: (p) => {
        p.append("tags", "react")
        p.append("tags", "vitest")
      },
    }

    const { params, selectedTags } = buildFetchNotesParams({
      filters,
      page: 2,
    })

    expect(selectedTags).toEqual(["react", "vitest"])
    expect(params.getAll("tags")).toEqual([])
    expect(params.get("_page")).toBeNull()
    expect(params.get("_per_page")).toBeNull()
  })
})