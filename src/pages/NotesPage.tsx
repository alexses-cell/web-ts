import {Link } from "react-router"
import type { NoteFilters } from "../types"
import {useState} from "react"
import NoteFilterForm from "../components/NoteFilterForm"
import { useAuthContext } from "../hooks/useAuthContext" 
import NotesList from "../components/NotesList"
import { useQueryClient } from "@tanstack/react-query"


export default function NotesPage() {
  const { user } = useAuthContext()
  const queryClient = useQueryClient()
  const [filters, setFilters] = useState<NoteFilters>({
  showHidden: () => {},
  sort: (params) => {
    params.set("_sort", "-createdAt");
  },
  authorId: (params) => params.set("authorId", user!.id),
})

  const handleFilterChange = (
    filter: string,
    fn: (params: URLSearchParams) => void
  ) => {
    setFilters((prev) => ({ ...prev, [filter]: fn }))
  }

  const handleDeleteNote = (id: string) => {
    fetch(`http://localhost:3000/notes/${id}`, {
      method: "DELETE",
    }).then(() => {
      // Сообщаем React Query, что нужно перекачать бесконечный список заново
      queryClient.invalidateQueries({ queryKey: ["notes"] })
    })
  }




  return (
    <>
      <Link
        className="bg-gray-100 p-2 rounded-md active:bg-gray-300 hover:bg-gray-200"
        to="/notes/new"
      >
        + Create Note
      </Link>
      
      <NoteFilterForm onFilterChange={handleFilterChange} />
      
      <NotesList filters={filters} onDelete={handleDeleteNote} />
    </>
  )
}
