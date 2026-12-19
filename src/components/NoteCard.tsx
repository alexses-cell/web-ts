import { Link } from "react-router"
import type { Note } from "../types"
import { useFavoritesStore } from "../stores/favorites.state"
import { useToastStore } from "../stores/toast.state"
import { memo } from "react"

interface Props {
  note: Note
  onDelete: (id: string) => void
}

const localeRu = new Intl.Locale("ru-RU")

function NoteCard({ note, onDelete }: Props) {
  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    onDelete(note.id)
  }

  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)
  const isFavorite = useFavoritesStore((s) => s.noteIds.includes(note.id))
  const addToast = useToastStore((s) => s.addToast)

  return (
    <div
      className={`p-4 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-600/80 hover:border-gray-200 dark:hover:border-gray-600 rounded-lg flex justify-between gap-4 transition ${
        note.hidden ? "opacity-60" : ""
      }`}
    >
      <div className="flex flex-col justify-between gap-2">
        <h2 className="text-sm text-gray-700 dark:text-gray-300 mt-1">
          {note.title}
        </h2>

        <div className="flex gap-2 items-center flex-wrap">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {note.createdAt.toLocaleString(localeRu)}
          </p>

          {note.tags.map((tag) => (
            <span
              key={tag}
              className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-0.5 text-sm text-gray-600 dark:text-gray-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-col items-end justify-between gap-1">
        <button
          type="button"
          data-testid={`favorite-btn-${note.id}`}
          aria-label={
            isFavorite ? "Удалить из избранного" : "Добавить в избранное"
          }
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
            className="w-16 text-center border border-gray-300 dark:border-gray-700 rounded-md px-2.5 py-0.5 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition"
          >
            Edit
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            className="w-16 text-center border border-gray-300 dark:border-gray-700 rounded-md px-2.5 py-0.5 text-gray-700 dark:text-gray-200 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-800 dark:hover:text-red-500 hover:border-red-400 dark:hover:border-red-900 cursor-pointer transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default memo(NoteCard)