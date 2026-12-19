import { memo, useRef } from "react"
import { useVirtualizer } from "@tanstack/react-virtual"
import { Link } from "react-router"
import NoteCard from "./NoteCard.tsx"
import type { Note } from "../types.ts"

interface Props {
  notes: Note[]
  isLoading: boolean
  error: Error | null
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => void
  onDelete: (id: string) => void
}

function NotesList({
  notes,
  isLoading,
  error,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  onDelete: handleDelete,
}: Props) {
  const parentRef = useRef<HTMLDivElement>(null)

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? notes.length + 1 : notes.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 115,
    overscan: 5,
    useFlushSync: false,
  })

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>
  if (notes.length === 0) return <div>Заметки не найдены</div>

  return (
    <div ref={parentRef} className="h-[70vh] overflow-y-auto">
      <div
        className="relative w-full"
        style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const isLoaderRow = virtualRow.index >= notes.length
          const note = notes[virtualRow.index]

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
                  type="button"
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
                  <NoteCard note={note} onDelete={handleDelete} />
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