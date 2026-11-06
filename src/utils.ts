import type { Note, NoteDTO } from "./types" // Исправлено: удалена лишняя запятая внутри NoteDTO

export function mapNoteFromDTO(note: NoteDTO): Note {
  return {
    id: note.id,
    authorId: note.authorId,
    title: note.title,
    content: note.content,
    createdAt: new Date(note.createdAt),
    hidden: note.hidden,
    tags: note.tags,
  }
}
