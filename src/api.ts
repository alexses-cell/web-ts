import type { Note, NoteDTO, User} from "./types"
import { mapNoteFromDTO } from "./utils"

export const API_URL = import.meta.env.VITE_API_URL

const PER_PAGE = 2

interface NotesResponsePaginated {
  data: NoteDTO[]
  first: number
  last: number
  next: number | null
  prev: number | null
  items: number
  pages: number
}

export type PaginatedNotes = Omit<NotesResponsePaginated, "data"> & {
  data: Note[]
}

export const fetchNotes = async ({
  signal,
  filters,
  user,
  page,
}: {
  filters: URLSearchParams
  signal: AbortSignal
  user: User
  page: number
}): Promise<PaginatedNotes> => {
  const { params, selectedTags, perPage } = buildFetchNotesParams({
    filters,
    user,
    page,
  })
  const query = params.toString() ? `?${params.toString()}` : ""

  if (selectedTags.length === 0) {
    const body = await get<NotesResponsePaginated>(`/notes${query}`, { signal })
    return { ...body, data: body.data.map(mapNoteFromDTO) }
  }

  const all = await get<NoteDTO[]>(`/notes${query}`, { signal })
  const filtered = all
    .map(mapNoteFromDTO)
    .filter((n) => selectedTags.every((t) => n.tags.includes(t)))

  const pages = Math.max(1, Math.ceil(filtered.length / perPage))
  return {
    data: filtered.slice((page - 1) * perPage, page * perPage),
    first: 1,
    last: pages,
    prev: page > 1 ? page - 1 : null,
    next: page < pages ? page + 1 : null,
    items: filtered.length,
    pages,
  }
}

export function buildFetchNotesParams({
  filters,
  user,
  page,
}: {
  filters: URLSearchParams
  user: User
  page: number
}) {
  const params = new URLSearchParams()
  const selectedTags = filters.getAll("tags")
  const perPageValue = Number(filters.get("per_page"))
  const perPage = perPageValue > 0 ? perPageValue : PER_PAGE

  params.set("authorId", user.id)
  params.set("_sort", filters.get("_sort") || "-createdAt")

  if (filters.get("show_hidden") === "false") {
    params.set("hidden", "false")
  }

  const search = filters.get("search")?.trim()
  if (search) {
    const where = {
      or: [
        { content: { contains: search } },
        { title: { contains: search } },
      ],
    }
    params.set("_where", JSON.stringify(where))
  }

  if (selectedTags.length === 0) {
    params.set("_page", String(page))
    params.set("_per_page", String(perPage))
  }

  return { params, selectedTags, perPage }
}

export const fetchTags = async ({
  authorId,
  signal,
}: {
  authorId: string
  signal: AbortSignal
}): Promise<string[]> => {
  const params = new URLSearchParams({ authorId })
  const notes = await get<NoteDTO[]>(`/notes?${params.toString()}`, { signal })
  return [...new Set(notes.flatMap((n) => n.tags))].sort()
}

export const fetchNote = async ({
  signal,
  id,
}: {
  id: string
  signal: AbortSignal
}) => {
  const data = await get<NoteDTO>(`/notes/${id}`,{
    signal,
  })
  return mapNoteFromDTO(data)
}

export const createNote = async (note: Omit<Note, "id">): Promise<Note> => {
  const response = await fetch(`${API_URL}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(note),
  })
  if (!response.ok) throw new Error("Failed to create note")
  const data: NoteDTO = await response.json()
  return mapNoteFromDTO(data)
}

export const updateNote = async ({
  id,
  ...note
}: {
  id: string
  title: string
  content: string
  hidden: boolean
  tags: string[]
}): Promise<Note> => {
  const response = await fetch(`${API_URL}/notes/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(note),
  })
  if (!response.ok) throw new Error("Failed to update note")
  const data: NoteDTO = await response.json()
  return mapNoteFromDTO(data)
}

export const deleteNote = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/notes/${id}`, {
    method: "DELETE",
  })
  if (!response.ok) throw new Error("Failed to delete note")
}

export const loginUser = async ({
  email,
  password,
}: {
  email: string
  password: string
}): Promise<User> => {
  const users = await get<User[]>("/users")
  const user = users.find(
    (u) => u.email === email && String(u.password) === password
  )
  if (!user) {
    throw new Error("Неверный email или пароль")
  }
  return user
}

export const registerUser = async ({
  email,
  password,
}: {
  email: string
  password: string
}): Promise<User> => {
  const users = await get<User[]>("/users")
  const exists = users.some((u) => u.email === email)
  if (exists) {
    throw new Error("Пользователь с таким email уже существует")
  }

  const response = await fetch(`${API_URL}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  if (!response.ok) throw new Error("Ошибка при регистрации")
  return response.json()
}

async function get<T>(
  url: string,
  { signal }: { signal?: AbortSignal } = {}
):Promise<T> {
  const response = await fetch(API_URL + url, { signal });
  return response.json();
}
