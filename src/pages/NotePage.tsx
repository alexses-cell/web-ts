import type { Note } from "../types"
import { useParams } from "react-router"
import { mapNoteFromDTO } from "../utils"
import { useQuery } from "@tanstack/react-query"

const localeRu= new Intl.Locale("ru-RU")

export default function NotePage() {
  const { id } = useParams()
  const { isLoading, error, data:note } = useQuery<Note>({
    queryKey: ["note", id],
    queryFn: ({ signal }) =>
    new Promise((resolve) =>
      setTimeout(resolve, 3000)
    ).then(() =>
      fetch(`http://localhost:3000/notes/${id}`, {
        signal,
      })
        .then((res) => res.json())
        .then(mapNoteFromDTO)
    ),
  staleTime: 1000 * 60 * 5,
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
  <div className="flex flex-col gap-4">
    <h1 className="text-2xl font-bold">{note.title}</h1>
    <div className="flex gap-2 items-center text-sm text-gray-500">
      <span>
        {note.createdAt.toLocaleString(localeRu)}
      </span>
      {note.tags.map((tag) => (
        <span
          key={tag}
          className="border rounded-md px-2 py-1 text-gray-700"
        >
          {tag}
        </span>
      ))}
    </div>
    <div className="bg-gray-100 p-4 rounded-md whitespace-pre-wrap">
      {note.content}
    </div>
  </div>
)



}
