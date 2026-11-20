import type { NoteDTO, NoteFilters } from "./types"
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

export const fetchNotes = async ({
  signal,
  filters,
  page,
}: {
  filters: NoteFilters
  signal: AbortSignal
  page: number
}) => {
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

async function get<T>(
  url: string,
  { signal }: { signal?: AbortSignal } = {}
):Promise<T> {
  const response = await fetch(API_URL + url, { signal });
  return response.json();
}
