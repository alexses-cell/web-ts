import { Link } from "react-router"
import type { Note } from "../types"
import { useFavoritesStore } from "../stores/favorites.state"
import { useToastStore } from "../stores/toast.state"

interface Props {
  note: Note
  onDelete: (id: string) => void
}

export default function NoteCard({
  note,
  onDelete,
}: Props) {
  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    onDelete(note.id) 
    
  }
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)
const isFavorite = useFavoritesStore((s) => s.noteIds.includes(note.id))
const addToast = useToastStore((s) => s.addToast)

  console.log("note rendered", note.id)
  return (
    <div
      className={`p-3 border rounded-md flex justify-between gap-4 ${
        note.hidden ? "opacity-50" : ""
      }`}
    >
      <div className="flex flex-col justify-between gap-2">
        <h2 className="text-lg font-bold">{note.title}</h2>

        <div className="flex gap-2 items-center">
          <p className="text-sm text-gray-500">
            {note.createdAt.toLocaleDateString()}
          </p>

          {note.tags.map((tag) => (
            <span
              key={tag}
              className="border rounded-md px-2 py-0.5 text-sm text-gray-600"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-col items-end justify-between gap-1">
        <button
          className="hover:cursor-pointer text-lg leading-none"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            toggleFavorite(note.id)
            addToast(
              isFavorite
                ? `Заметка "${note.title}" удалена из избранного`
                : `Заметка "${note.title}" добавлена в избранное`
            )
          }}
        >
          {isFavorite ? "⭐" : "☆"}
        </button>

        <div className="flex flex-col items-end gap-1.5 text-sm">
          <Link
            to={`/notes/${note.id}/change`}
            onClick={(e) => e.stopPropagation()}
            className="w-16 text-center border border-gray-300 rounded-md px-2.5 py-0.5 text-gray-700 hover:bg-green-50 hover:text-green-800 hover:border-green-500 active:bg-green-100 cursor-pointer transition"
          >
            Edit
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            className="w-16 text-center border border-gray-300 rounded-md px-2.5 py-0.5 text-gray-700 hover:bg-green-50 hover:text-green-800 hover:border-green-500 active:bg-green-100 cursor-pointer transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
