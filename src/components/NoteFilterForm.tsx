import { memo, useEffect, useRef, useState } from "react"
import Search from "./filters/Search"

interface Props {
  availableTags: string[]
  filters: URLSearchParams
  setFilters: (
    fn: (prev: URLSearchParams) => URLSearchParams
  ) => void
}

function NoteFilterForm({
  availableTags,
  filters,
  setFilters,
}: Props) {

  const handleSearchChange = (value: string) => {
  setFilters((prev) => {
    const next = new URLSearchParams(prev)
    if (value.trim() === "") {
      next.delete("search")
    } else {
      next.set("search", value.trim())
    }
    return next
  })
}

  const handleShowHiddenChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const checked = e.target.checked
    setFilters((prev) => {
      const next = new URLSearchParams(prev)
      if (checked) {
        next.delete("show_hidden")
      } else {
        next.set("show_hidden", "false")
      }
      return next
    })
  }

  const handlePerPageChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const value = e.target.value
    setFilters((prev) => {
      const next = new URLSearchParams(prev)
      next.set("per_page", value)
      return next
    })
  }

  const handleSortChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const value = e.target.value
    setFilters((prev) => {
      const next = new URLSearchParams(prev)
      next.set("_sort", value)
      return next
    })
  }

  const selectedTags = filters.getAll("tags")
  const [tagQuery, setTagQuery] = useState("")
  const [isTagsOpen, setIsTagsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const tagInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsTagsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const updateTags = (nextTags: string[]) => {
    setFilters((prev) => {
      const next = new URLSearchParams(prev)
      next.delete("tags")
      nextTags.forEach((tag) => next.append("tags", tag))
      return next
    })
  }

  const toggleTag = (tag: string) => {
    updateTags(
      selectedTags.includes(tag)
        ? selectedTags.filter((t) => t !== tag)
        : [...selectedTags, tag]
    )
    setTagQuery("")
    tagInputRef.current?.focus()
  }

  const filteredTags = availableTags.filter((tag) =>
    tag.toLowerCase().includes(tagQuery.trim().toLowerCase())
  )

return (
    <div className="my-4 flex flex-wrap gap-2 items-center">
      <Search
        placeholder="Search"
        value={filters.get("search") || ""}
        onChange={handleSearchChange}
      />

      <select
        className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-transparent dark:border-gray-700 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"
        value={filters.get("_sort") || "-createdAt"}
        onChange={handleSortChange}
      >
        <option value="-createdAt">Новые сверху</option>
        <option value="createdAt">Старые сверху</option>
      </select>

      <div className="relative" ref={dropdownRef}>
        <div
          onClick={() => {
            setIsTagsOpen(true)
            tagInputRef.current?.focus()
          }}
          className="min-w-52 flex flex-wrap items-center justify-between gap-1 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-transparent dark:border-gray-700 px-3 py-2 rounded-md cursor-text transition"
        >
          <div className="flex flex-wrap gap-1 items-center flex-1">
            {selectedTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600"
              >
                {tag}
                <button
                  type="button"
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleTag(tag)
                  }}
                >
                  ×
                </button>
              </span>
            ))}

            <input
              ref={tagInputRef}
              type="text"
              value={tagQuery}
              onFocus={() => setIsTagsOpen(true)}
              onChange={(e) => {
                setTagQuery(e.target.value)
                setIsTagsOpen(true)
              }}
              placeholder={selectedTags.length === 0 ? "Tags" : ""}
              className="bg-transparent outline-none text-sm min-w-14 flex-1 placeholder:text-gray-400"
            />
          </div>

          {(selectedTags.length > 0 || tagQuery) && (
            <button
              type="button"
              className="cursor-pointer px-1"
              onClick={(e) => {
                e.stopPropagation()
                setTagQuery("")
                updateTags([])
              }}
            >
              ×
            </button>
          )}
        </div>

        {isTagsOpen && (
          <div className="absolute left-0 right-0 mt-1 z-30 max-h-48 overflow-y-auto rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900">
            {!tagQuery.trim() && (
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
            )}

            {filteredTags.length === 0 ? (
              <div className="px-3 py-1.5 text-sm text-gray-400">
                Теги не найдены
              </div>
            ) : (
              filteredTags.map((tag) => (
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
              ))
            )}
          </div>
        )}
      </div>

      <label className="flex items-center gap-2">
        <input
          className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-transparent dark:border-gray-700 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"
          type="checkbox"
          checked={filters.get("show_hidden") !== "false"}
          onChange={handleShowHiddenChange}
        />
        Show Hidden
      </label>

      <label className="flex items-center gap-2">
        Per Page:
        <select
          className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-transparent dark:border-gray-700 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"
          value={filters.get("per_page") || "2"}
          onChange={handlePerPageChange}
        >
          <option value="2">2</option>
          <option value="10">10</option>
          <option value="500">500</option>
        </select>
      </label>
    </div>
  )
}

export default memo(NoteFilterForm)