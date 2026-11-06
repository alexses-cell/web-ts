import {Link } from "react-router"
import NoteCard from "../components/NoteCard"
import type { Note, NoteDTO, NoteFilters } from "../types"
import { useEffect, useState } from "react"
import { mapNoteFromDTO } from "../utils"
import NoteFilterForm from "../components/NoteFilterForm"
import { useAuthContext } from "../hooks/useAuthContext" 

export default function NotesPage() {
  const { user } = useAuthContext()
  const [notes, setNotes] = useState<Note[]>([])
  const [filters, setFilters] = useState<NoteFilters>({
  showHidden: () => {},
  sort: (params) => {
    params.set("_sort", "createdAt");
    params.set("_order", "desc");
  },
  authorId: (params) => params.set("authorId", user!.id),
})

  const handleFilterChange = (
    filter: string,
    fn: (params: URLSearchParams) => void
  ) => {
    setFilters((prev) => ({ ...prev, [filter]: fn }))
  }

  console.log(filters)

  useEffect(() => {
    const params = new URLSearchParams()
    Object.values(filters).forEach((fn) => fn(params))

    const query = params.toString()
      ? `?${params.toString()}`
      : ""

    fetch(`http://localhost:3000/notes${query}`)
      .then((res) => res.json())
      .then((data: NoteDTO[]) =>
        setNotes(data.map(mapNoteFromDTO))
      )
  }, [filters])


  const handleDelete = (id: string) => {
    fetch(`http://localhost:3000/notes/${id}`, {
      method: "DELETE",
    }).then(() => {
      setNotes(notes.filter((note) => note.id !== id))
    })
  }

  

  return (
    <>
      <Link 
      className="bg-gray-100 p-2 rounded-md active:bg-gray-300 hover:bg-gray-200 disabled:opacity-20"
      to="/notes/new"> +Create Note </Link>
      <NoteFilterForm onFilterChange={handleFilterChange} />
      <div className="flex flex-col gap-4">
      {notes.map((note) => (
        <Link key={note.id} 
        to={`/notes/${note.id}`} 
        className="hover:bg-gray-200 p-2">
          <NoteCard 
        key={note.id} 
        note={note} 
        onDelete={handleDelete}/></Link>
      ))}
    </div>
  </>
  )
} 


