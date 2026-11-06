import type { Note } from "../types"
// import styles from "./NoteCard.module.css"
import DeleteButton from "../DeleteButton"

interface Props {
  note: Note
  onDelete: (id: string) => void
}

export default function NoteCard({
  note,
  onDelete,
}: Props) {
  return (
    <div className={`p-2 border rounded-md ${note.hidden ? "opacity-50" : ""}`}>
      <h2 className="text-lg font-bold">{note.title}</h2>

        <DeleteButton onDelete={() => onDelete(note.id)} />
      <div className="flex gap-2 items-center">
        <p>{note.createdAt.toLocaleDateString()}</p>

        {note.tags.map((tag) => (
          <span 
            key={tag} 
            className="border rounded-md px-2 py-1 text-gray-600"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}
