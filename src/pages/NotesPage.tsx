import {Link } from "react-router"
import NoteCard from "../components/NoteCard"
import type { Note, NoteFilters } from "../types"
import {useState,useEffect } from "react"
import NoteFilterForm from "../components/NoteFilterForm"
import { useAuthContext } from "../hooks/useAuthContext" 
import { useQuery} from "@tanstack/react-query"
import { fetchNotes } from "../api"


export default function NotesPage() {
  const { user } = useAuthContext()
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

  const {
  isLoading,
  error,
  data: notes,refetch,
} = useQuery<Note[]>({
  queryKey: ["notes"],
  queryFn: ({ signal }) => fetchNotes({signal,filters}),
  },
)

useEffect(() => {
  refetch()
}, [filters, refetch])


  console.log(filters)

const handleDelete = (id: string) => {
  fetch(`http://localhost:3000/notes/${id}`, {
    method: "DELETE",
  }).then(() => {
    // 2. Вместо setNotes говорим React Query, что ключ ["notes"] со скриншота устарел.
    // Твой useQuery сам поймет, что нужно перевыполнить fetch() и обновить экран.
    refetch() })
}
  // const handleDelete = (id: string) => {
  //   fetch(`http://localhost:3000/notes/${id}`, {
  //     method: "DELETE",
  //   }).then(() => {
  //     setNotes(notes.filter((note) => note.id !== id))
  //   })
  // }

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>


  return (
  <>
    <Link
      className="bg-gray-100 p-2 rounded-md active:bg-gray-300"
      to="/notes/new"
    >
      + Create Note
    </Link>
    
    <NoteFilterForm onFilterChange={handleFilterChange} />
    
    {isLoading ? (
      <div>Loading...</div>
    ) : error ? (
      <div>Error: {(error as Error).message}</div>
    ) : (
      <div className="flex flex-col gap-4">
        {notes?.map((note) => (
          <Link
            key={note.id}
            to={`/notes/${note.id}`}
            className="hover:bg-gray-200 rounded-md block"
          >
            <NoteCard 
            key={note.id} 
            note={note} 
            onDelete={handleDelete}/>
          </Link>
        ))}
      </div>
    )}
  </>
);


}
