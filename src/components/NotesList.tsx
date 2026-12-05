import { memo, useMemo, useRef } from "react"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useVirtualizer } from "@tanstack/react-virtual"
import type { NoteFilters } from "../types.ts"
import NoteCard from "../components/NoteCard.tsx"
import { fetchNotes } from "../api.ts"
import { Link } from "react-router"

interface Props {
  filters: NoteFilters
  onDelete: (id: string) => void
}

function NotesList({
  filters,
  onDelete: handleDelete,
}: Props) {
  const parentRef = useRef<HTMLDivElement>(null)

  const filterKey = useMemo(() => {
    const filterParams = new URLSearchParams()
    Object.values(filters).forEach((fn) => fn(filterParams))
    return filterParams.toString()
  }, [filters])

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

  const allNotes = useMemo(
    () => notes?.pages.flatMap((page) => page.data) ?? [],
    [notes]
  )

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? allNotes.length + 1 : allNotes.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 115,
    overscan: 5,
    useFlushSync: false,
  })

  
  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>
  if (allNotes.length === 0) return <div>Заметки не найдены</div>

  return (
    <div ref={parentRef} className="h-[70vh] overflow-y-auto">
      <div
        className="relative w-full"
        style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const isLoaderRow = virtualRow.index >= allNotes.length
          const note = allNotes[virtualRow.index]

          return (
            <div
              key={isLoaderRow || !note ? "loader" : note.id}
              data-index={virtualRow.index}
              ref={rowVirtualizer.measureElement}
              className="absolute top-0 left-0 w-full pb-4"
              style={{ transform: `translateY(${virtualRow.start}px)` }}
            >
              {isLoaderRow || !note ? (
                <button
                  className="w-full bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 px-4 py-2 rounded-md cursor-pointer transition"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? "Loading..." : "Load more"}
                </button>
              ) : (
                <Link
                  to={`/notes/${note.id}`}
                  className="hover:bg-gray-200 rounded-md block"
                >
                  <NoteCard
                    note={note}
                    onDelete={handleDelete}
                  />
                </Link>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default memo(NotesList)