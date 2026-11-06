import { useEffect, useState } from "react"
import type { Note,NoteDTO } from "../types"
import { useParams } from "react-router"
import { mapNoteFromDTO } from "../utils"

const localeRu= new Intl.Locale("ru-RU")

export default function NotePage() {
  const { id } = useParams()
  const [note, setNote] = useState<Note | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

useEffect(() => {
    const abortController = new AbortController()
  setIsLoading(true)
  setError(null)
  ;(async () => {
    await new Promise((resolve) =>
        setTimeout(resolve, 3000)
)
    try {
      for (let i = 0; i < 3; i++) {
        try {
          const res = await fetch(
            `http://localhost:3000/notes/${id}`,
            {signal:abortController.signal}
          )
          const data: NoteDTO = await res.json()
          console.log("note fetched",data)
          setNote(mapNoteFromDTO(data))
          setError(null)
          return
        } catch (err) {
          if (i === 2) {
            throw err
          }
        }
      }
    } catch (err: any) {
      if (err?.name === "AbortError") {
        return
      }
      console.error(err) // TODO: отправить ошибку на сервер
      setError(
        "Failed to load note, please try again later"
      )
    } finally {
      setIsLoading(false)
    }
  })()
return () => {
  console.log("aborting fetch")
  abortController.abort()
}
}, [id])




if (isLoading)
  return <div className="text-center">Loading...</div>

if (error)
  return (
    <div className="text-center text-red-500">
      {error}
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
