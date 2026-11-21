import { useInfiniteQuery } from "@tanstack/react-query"
import type { NoteFilters } from "../types.ts"
import NoteCard from "../components/NoteCard.tsx"
import { fetchNotes } from "../api.ts"
import { Link } from "react-router"

interface Props {
  filters: NoteFilters
  onDelete: (id: string) => void
}

export default function NotesList({
  filters,
  onDelete: handleDelete,
}: Props) {
  const filterParams = new URLSearchParams()
Object.values(filters).forEach((fn) => fn(filterParams))
const filterKey = filterParams.toString()

const {
  isLoading,
  error,
  data: notes,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
} = useInfiniteQuery({
  queryKey: ["notes", filterKey],
  queryFn: ({ signal, pageParam = 1 }) =>
    fetchNotes({ signal, filters, page: pageParam as number }),
  initialPageParam: 1,
  getNextPageParam: (lastPage) => lastPage.next,
})



  
  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div className="flex flex-col gap-4">
  {notes!.pages.flatMap((page) =>
    page.data.map((note) => (
      <Link
        key={note.id}
        to={`/notes/${note.id}`}
        className="hover:bg-gray-200 rounded-md block"
      >
        <NoteCard 
          note={note} 
          onDelete={() => handleDelete(note.id)}
        />
      </Link>
    ))
  )}
  
  {hasNextPage && (
        <button
      className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 px-4 py-2 rounded-md cursor-pointer transition"      onClick={() => fetchNextPage()}
      disabled={isFetchingNextPage}
    >
      {isFetchingNextPage ? "Loading..." : "Load more"}
    </button>
  )}
</div>

  )
}
