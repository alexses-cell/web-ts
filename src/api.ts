import type { Note, NoteDTO, NoteFilters, User} from "./types"
import { mapNoteFromDTO } from "./utils"

export const API_URL = import.meta.env.VITE_API_URL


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
  page,
}: {
  filters: NoteFilters
  signal: AbortSignal
  page: number
}): Promise<PaginatedNotes> => {
  const params = new URLSearchParams()
  params.set("_page", page.toString())
  params.set("_per_page", "2")
  Object.values(filters).forEach((fn) => fn(params))
  
  const query = params.toString()
    ? `?${params.toString()}`
    : ""

  const body = await get<NotesResponsePaginated>( `/notes${query}`,
    {signal
  })

  return {
    ...body,
    data: body.data.map(mapNoteFromDTO),
  }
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
