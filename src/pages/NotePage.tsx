import type { Note } from "../types"
import { Link, useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { fetchNote } from "../api"

const localeRu= new Intl.Locale("ru-RU")

export default function NotePage() {
  const { id } = useParams()
  const { isLoading, error, data:note } = useQuery<Note>({
    queryKey: ["note", id],
    queryFn: ({ signal }) => fetchNote({signal,id:id!}),
  staleTime: 1000 * 60 * 5,
  enabled: !!id,
  })


if (isLoading)
  return <div className="text-center">Loading...</div>

if (error)
  return (
    <div className="text-center text-red-500">
      {error.message}
    </div>
  )

if (!note) return <div>No note...</div>




  return (
  <div className="max-w-2xl mx-auto">
    {/* Верхняя панель навигации */}
    <div className="flex items-center justify-between mb-4">
      <Link
        to="/notes"
        className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition"
      >
        ← Back to notes
      </Link>

      <Link
        to={`/notes/${note.id}/change`} // (укажи свой путь редактирования, если он /notes/${note.id})
        className="px-3 py-1.5 rounded-md border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 text-sm font-medium transition"
      >
        Edit
      </Link>
    </div>

    {/* Карточка заметки */}
    <article className="p-6 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
      <div className="border-b border-gray-200 dark:border-gray-800 pb-4 mb-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {note.title}
          </h1>
          {note.hidden && (
            <span className="px-2 py-0.5 text-xs rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
              Hidden
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-3">
          <time className="text-sm text-gray-500 dark:text-gray-400">
            {note.createdAt.toLocaleString(localeRu)}
          </time>

          {note.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      <p className="text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap">
        {note.content}
      </p>
    </article>
  </div>
)
}
