import { useState } from "react"

interface Props {
  onFilterChange: (
    filter: string,
    fn: (params: URLSearchParams) => void
  ) => void
}

export default function NoteFilterForm({
  onFilterChange,
}: Props) {
  const [search, setSearch] = useState("")
  const handleSearchChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearch(e.target.value)
    onFilterChange("search", (params) => {
      params.delete("title_like")
      if (e.target.value.trim()) {
        params.set("title_like", e.target.value.trim())
      }
    })
  }

  const [showHidden, setShowHidden] = useState(true)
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

  return (
  <div className="my-4 flex gap-2 items-center">
    <input
      className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder:text-gray-400 border border-transparent dark:border-gray-700 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"      type="text"
      placeholder="Search"
      value={search}
      onChange={handleSearchChange}
    />
    <input
      className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder:text-gray-400 border border-transparent dark:border-gray-700 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"      type="checkbox"
      checked={showHidden}
      onChange={handleShowHiddenChange}
    />
    Show Hidden
  </div>
);

} 
