import { memo, useEffect, useRef, useState } from "react"
import useDebounced from "../hooks/use-debounced"

interface Props {
  availableTags: string[]
  onFilterChange: (
    filter: string,
    fn: (params: URLSearchParams) => void
  ) => void
}

const inputClass =
  "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder:text-gray-400 border border-transparent dark:border-gray-700 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"

function NoteFilterForm({
  onFilterChange,
}: Props) {
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounced(search, 500)
  const isFirstRender = useRef(true)

  const [showHidden, setShowHidden] = useState(true)
  const [sortOrder, setSortOrder] = useState<"-createdAt" | "createdAt">(
    "-createdAt"
  )
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [isTagsOpen, setIsTagsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const trimmed = debouncedSearch.trim()
    onFilterChange("search", (params) => {
      params.delete("title:contains")
      if (trimmed) {
        params.set("title:contains", trimmed)
      }
    })
  }, [debouncedSearch, onFilterChange])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsTagsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])
  
  const handleShowHiddenChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setShowHidden(e.target.checked)
    onFilterChange("showHidden", (params) => {
      params.delete("hidden")
      if (!e.target.checked) {
        params.set("hidden", "false")
      }
    })
  }

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as "-createdAt" | "createdAt"
    setSortOrder(value)
    onFilterChange("sort", (params) => {
      params.set("_sort", value)
    })
  }

  const updateTags = (nextTags: string[]) => {
    setSelectedTags(nextTags)
    onFilterChange("tags", (params) => {
      params.delete("tags")
      nextTags.forEach((tag) => params.append("tags", tag))
    })
  }

  const toggleTag = (tag: string) => {
    const nextTags = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag]
    updateTags(nextTags)
  }


  return (
  <div className="my-4 flex gap-2 items-center">
    <input
      className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder:text-gray-400 border border-transparent dark:border-gray-700 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"
      type="text"
      placeholder="Search"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />
    <select
      className={inputClass}
      value={sortOrder}
      onChange={handleSortChange}
    >
      <option value="-createdAt">Новые сверху</option>
      <option value="createdAt">Старые сверху</option>
    </select>

    <div className="relative" ref={dropdownRef}>
        <div
          onClick={() => setIsTagsOpen((prev) => !prev)}
          className={`${inputClass} min-w-48 flex flex-wrap items-center justify-between gap-1.5 cursor-pointer`}
        >
          <div className="flex flex-wrap gap-1 items-center">
            {selectedTags.length === 0 ? (
              <span className="text-gray-400">Tags</span>
            ) : (
              selectedTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleTag(tag)
                    }}
                    className="cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>

          {selectedTags.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                updateTags([])
              }}
              className="cursor-pointer px-1"
            >
              ×
            </button>
          )}
        </div>

        {isTagsOpen && (
          <div className="absolute left-0 right-0 mt-1 z-30 max-h-48 overflow-y-auto rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900">
            <button
              type="button"
              onClick={() => updateTags([])}
              className={`w-full text-left px-3 py-1.5 cursor-pointer ${
                selectedTags.length === 0
                  ? "bg-blue-600 text-white"
                  : "hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              All
            </button>

            {availableTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`w-full text-left px-3 py-1.5 cursor-pointer ${
                  selectedTags.includes(tag)
                    ? "bg-blue-600 text-white"
                    : "hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

    <input
      className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder:text-gray-400 border border-transparent dark:border-gray-700 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"      
      type="checkbox"
      checked={showHidden}
      onChange={handleShowHiddenChange}
    />
    Show Hidden
  </div>
);

} 

export default memo(NoteFilterForm)
