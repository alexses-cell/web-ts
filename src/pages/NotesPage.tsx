import {Link } from "react-router"
import type { NoteFilters } from "../types"
import {useState} from "react"
import NoteFilterForm from "../components/NoteFilterForm"
import { useAuthStore } from "../stores/auth.state" 
import NotesList from "../components/NotesList"
import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query"
import { deleteNote, type PaginatedNotes } from "../api"
import { useToastStore } from "../stores/toast.state"


export default function NotesPage() {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()
  const addToast = useToastStore((s) => s.addToast)
  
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

  const { mutate: handleDeleteNote } = useMutation({
    mutationFn: deleteNote,
    onMutate: async (deletedId) => {
      await queryClient.cancelQueries({ queryKey: ["notes"] })

      const previousNotes = queryClient.getQueriesData<
        InfiniteData<PaginatedNotes>
      >({ queryKey: ["notes"] })

      const deletedNote = previousNotes
        .flatMap(([, data]) => data?.pages.flatMap((p) => p.data) ?? [])
        .find((n) => n.id === deletedId)

      queryClient.setQueriesData<InfiniteData<PaginatedNotes>>(
        { queryKey: ["notes"] },
        (oldData) => {
          if (!oldData) return oldData
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              data: page.data.filter((note) => note.id !== deletedId),
            })),
          }
        }
      )

      addToast(`Заметка "${deletedNote?.title ?? ""}" удалена`)

      return { previousNotes }

    },
    onError: (_err, _deletedId, context) => {
      context?.previousNotes.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data)
      })
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
    },
  })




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
