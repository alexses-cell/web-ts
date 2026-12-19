import { useMemo } from "react"
import { Link, useSearchParams } from "react-router"
import NoteFilterForm from "../components/NoteFilterForm"
import { useAuthStore } from "../stores/auth.state"
import NotesList from "../components/NotesList"
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query"
import {
  deleteNote,
  fetchNotes,
  fetchTags,
  type PaginatedNotes,
} from "../api"
import { useToastStore } from "../stores/toast.state"
import useDebounced from "../hooks/use-debounced"

const EMPTY_TAGS: string[] = []

export default function NotesPage() {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()
  const addToast = useToastStore((s) => s.addToast)

  const [filters, setFilters] = useSearchParams()
  const debouncedFilters = useDebounced(filters, 500)

  const { data: availableTags = EMPTY_TAGS } = useQuery({
    queryKey: ["tags", user?.id],
    queryFn: ({ signal }) => fetchTags({ authorId: user!.id, signal }),
    enabled: !!user,
    staleTime: 1000 * 60 * 5,
  })

  const {
    isLoading,
    error,
    data: notes,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["notes", user?.id, debouncedFilters.toString()],
    queryFn: ({ signal, pageParam = 1 }) =>
      fetchNotes({
        signal,
        filters: debouncedFilters,
        user: user!,
        page: pageParam as number,
      }),
    enabled: !!user,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.next,
  })

  const allNotes = useMemo(
    () => notes?.pages.flatMap((page) => page.data) ?? [],
    [notes]
  )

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
      queryClient.invalidateQueries({ queryKey: ["tags"] })
    },
  })

  return (
    <>
      <Link
        to="/notes/new"
        className="inline-block bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 active:bg-gray-300 dark:active:bg-gray-600 px-3 py-2 rounded-md font-medium transition"
      >
        + Create Note
      </Link>

      <NoteFilterForm
        availableTags={availableTags}
        filters={filters}
        setFilters={setFilters}
      />
      <NotesList
        notes={allNotes}
        isLoading={isLoading}
        error={error}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
        onDelete={handleDeleteNote}
      />
    </>
  )
}