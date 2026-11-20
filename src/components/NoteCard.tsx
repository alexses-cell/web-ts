import type { Note } from "../types"
import DeleteButton from "../DeleteButton"
import { useFavoritesStore } from "../stores/favorites.state"

interface Props {
  note: Note
  onDelete: (id: string) => void
}

export default function NoteCard({
  note,
  onDelete,
}: Props) {
  const { toggleFavorite } = useFavoritesStore()
  const isFavorite = useFavoritesStore((state) =>
    state.noteIds.includes(note.id)
  )

  console.log("note rendered", note.id)
  return (
    <div
      className={`p-2 border rounded-md ${note.hidden ? "opacity-50" : ""}`}
    >
      <div className="flex gap-2 justify-between items-center">
        <h2 className="text-lg font-bold">{note.title}</h2>
        <button
          className="hover:cursor-pointer"
          onClick={(e) => {
            e.preventDefault()
            toggleFavorite(note.id)
          }}
        >
          {isFavorite ? "⭐" : "☆"}
        </button>
      </div>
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
