import {
  afterEach,
  beforeEach,
  describe,
  expect,
  test,
  vitest,
} from "vitest"
import {
  buildFetchNotesParams,
  createNote,
  deleteNote,
  fetchNotes,
  fetchTags,
  loginUser,
  registerUser,
  updateNote,
} from "./api"
import type { NoteDTO, User } from "./types"
import { mapNoteFromDTO } from "./utils"

describe("buildFetchNotesParams", () => {
  let filters: URLSearchParams
  let user: User

  beforeEach(() => {
    filters = new URLSearchParams()
    user = getMockUser()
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

describe("fetchNotes", () => {
  afterEach(() => {
    vitest.unstubAllGlobals()
  })

  test("returns valid notes", async () => {
    const noteDTO = getMockNoteDTO()
    const user = getMockUser()

    vitest.stubGlobal("fetch", async (url: string) => {
      expect(new URL(url).pathname).toBe("/notes")
      return {
        json: async () => ({
          first: 1,
          last: 1,
          next: null,
          prev: null,
          items: 1,
          pages: 1,
          data: [noteDTO],
        }),
      }
    })

    const page = await fetchNotes({
      signal: new AbortController().signal,
      filters: new URLSearchParams(),
      page: 1,
      user,
    })

    expect(page.first).toBe(1)
    expect(page.last).toBe(1)
    expect(page.next).toBeNull()
    expect(page.prev).toBeNull()
    expect(page.items).toBe(1)
    expect(page.pages).toBe(1)
    expect(page.data).toEqual([mapNoteFromDTO(noteDTO)])
  })

  test("filters by selected tags and paginates on client", async () => {
    const user = getMockUser()
    const notes = [
      { ...getMockNoteDTO(), id: "1", tags: ["react", "ts"] },
      { ...getMockNoteDTO(), id: "2", tags: ["react"] },
      { ...getMockNoteDTO(), id: "3", tags: ["react", "ts", "vitest"] },
      { ...getMockNoteDTO(), id: "4", tags: ["react", "ts"] },
    ]

    vitest.stubGlobal("fetch", async (url: string) => {
      const parsed = new URL(url)
      expect(parsed.pathname).toBe("/notes")
      expect(parsed.searchParams.get("_page")).toBeNull()
      return {
        json: async () => notes,
      }
    })

    const filters = new URLSearchParams()
    filters.append("tags", "react")
    filters.append("tags", "ts")

    const page = await fetchNotes({
      signal: new AbortController().signal,
      filters,
      page: 1,
      user,
    })

    expect(page.items).toBe(3)
    expect(page.pages).toBe(2)
    expect(page.prev).toBeNull()
    expect(page.next).toBe(2)
    expect(page.data.map((n) => n.id)).toEqual(["1", "3"])
  })
})

describe("fetchTags", () => {
  afterEach(() => {
    vitest.unstubAllGlobals()
  })

  test("returns unique sorted tags", async () => {
    const notes = [
      { ...getMockNoteDTO(), id: "1", tags: ["vitest", "react"] },
      { ...getMockNoteDTO(), id: "2", tags: ["react", "api"] },
    ]

    vitest.stubGlobal("fetch", async (url: string) => {
      const parsed = new URL(url)
      expect(parsed.pathname).toBe("/notes")
      expect(parsed.searchParams.get("authorId")).toBe("1")
      return {
        json: async () => notes,
      }
    })

    const tags = await fetchTags({
      authorId: "1",
      signal: new AbortController().signal,
    })

    expect(tags).toEqual(["api", "react", "vitest"])
  })
})

describe("createNote", () => {
  afterEach(() => {
    vitest.unstubAllGlobals()
  })

  test("sends POST and returns mapped note", async () => {
    const noteDTO = getMockNoteDTO()

    vitest.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      expect(new URL(url).pathname).toBe("/notes")
      expect(init?.method).toBe("POST")
      return {
        ok: true,
        json: async () => noteDTO,
      }
    })

    const { id: _, ...payload } = mapNoteFromDTO(noteDTO)
    const created = await createNote(payload)

    expect(created).toEqual(mapNoteFromDTO(noteDTO))
  })

  test("throws when response is not ok", async () => {
    vitest.stubGlobal("fetch", async () => ({
      ok: false,
    }))

    const { id: _, ...payload } = mapNoteFromDTO(getMockNoteDTO())
    await expect(createNote(payload)).rejects.toThrow("Failed to create note")
  })
})

describe("updateNote", () => {
  afterEach(() => {
    vitest.unstubAllGlobals()
  })

  test("sends PATCH and returns mapped note", async () => {
    const noteDTO = { ...getMockNoteDTO(), title: "Updated" }

    vitest.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      expect(new URL(url).pathname).toBe("/notes/1")
      expect(init?.method).toBe("PATCH")
      return {
        ok: true,
        json: async () => noteDTO,
      }
    })

    const updated = await updateNote({
      id: "1",
      title: "Updated",
      content: noteDTO.content,
      hidden: noteDTO.hidden,
      tags: noteDTO.tags,
    })

    expect(updated).toEqual(mapNoteFromDTO(noteDTO))
  })

  test("throws when response is not ok", async () => {
    vitest.stubGlobal("fetch", async () => ({
      ok: false,
    }))

    await expect(
      updateNote({
        id: "1",
        title: "Updated",
        content: "Test",
        hidden: false,
        tags: [],
      })
    ).rejects.toThrow("Failed to update note")
  })
})

describe("deleteNote", () => {
  afterEach(() => {
    vitest.unstubAllGlobals()
  })

  test("sends DELETE request", async () => {
    vitest.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      expect(new URL(url).pathname).toBe("/notes/1")
      expect(init?.method).toBe("DELETE")
      return { ok: true }
    })

    await expect(deleteNote("1")).resolves.toBeUndefined()
  })

  test("throws when response is not ok", async () => {
    vitest.stubGlobal("fetch", async () => ({
      ok: false,
    }))

    await expect(deleteNote("999")).rejects.toThrow("Failed to delete note")
  })
})

describe("loginUser", () => {
  afterEach(() => {
    vitest.unstubAllGlobals()
  })

  test("returns matching user", async () => {
    const mockUser = getMockUser()

    vitest.stubGlobal("fetch", async (url: string) => {
      expect(new URL(url).pathname).toBe("/users")
      return {
        json: async () => [mockUser],
      }
    })

    const user = await loginUser({
      email: mockUser.email,
      password: mockUser.password,
    })

    expect(user).toEqual(mockUser)
  })

  test("throws on invalid credentials", async () => {
    vitest.stubGlobal("fetch", async () => ({
      json: async () => [getMockUser()],
    }))

    await expect(
      loginUser({ email: "test@test.com", password: "wrong" })
    ).rejects.toThrow("Неверный email или пароль")
  })
})

describe("registerUser", () => {
  afterEach(() => {
    vitest.unstubAllGlobals()
  })

  test("throws when email already exists", async () => {
    const mockUser = getMockUser()

    vitest.stubGlobal("fetch", async () => ({
      json: async () => [mockUser],
    }))

    await expect(
      registerUser({ email: mockUser.email, password: "123" })
    ).rejects.toThrow("Пользователь с таким email уже существует")
  })

  test("creates new user via POST when email is free", async () => {
    const newUser = { ...getMockUser(), id: "2", email: "new@test.com" }

    vitest.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      expect(new URL(url).pathname).toBe("/users")
      if (init?.method === "POST") {
        return {
          ok: true,
          json: async () => newUser,
        }
      }
      return {
        json: async () => [getMockUser()],
      }
    })

    const created = await registerUser({
      email: newUser.email,
      password: newUser.password,
    })

    expect(created).toEqual(newUser)
  })
})

function getMockUser(): User {
  return {
    id: "1",
    email: "test@test.com",
    password: "test",
  }
}

function getMockNoteDTO(): NoteDTO {
  return {
    id: "1",
    title: "Test Note",
    content: "Test Content",
    createdAt: new Date().toISOString(),
    authorId: "1",
    hidden: false,
    tags: [],
  }
}