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



async function get<T>(
  url: string,
  { signal }: { signal?: AbortSignal } = {}
):Promise<T> {
  const response = await fetch(API_URL + url, { signal });
  return response.json();
}
