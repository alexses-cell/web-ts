import type { NoteDTO, NoteFilters } from "./types"
import { mapNoteFromDTO } from "./utils"

const API_URL = import.meta.env.VITE_API_URL


export const fetchNotes = async ({
  filters,
  signal,
}: {
  filters: NoteFilters;
  signal: AbortSignal;
}) => {
  const params = new URLSearchParams();
  Object.values(filters).forEach((fn) => fn(params));
  
  const query = params.toString() 
    ? `?${params.toString()}` 
    : "";
  
  const data= await get<NoteDTO[]>(`/notes${query}`, { signal });
  return data.map(mapNoteFromDTO)

};


export const fetchNote = async ({
  signal,
  id,
}: {
  id: string;
  signal: AbortSignal;
}) => {
  const response = await fetch(
    `${API_URL}/notes/${id}`, 
    { signal }
  );
  const data: NoteDTO = await response.json();
  return mapNoteFromDTO(data);
};

async function get<T>(
  url: string,
  { signal }: { signal?: AbortSignal } = {}
) {
  const response = await fetch(API_URL + url, { signal });
  return response.json();
}
