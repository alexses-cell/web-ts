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
      className="bg-gray-100 p-2 rounded-md"
      type="text"
      placeholder="Search"
      value={search}
      onChange={handleSearchChange}
    />
    <input
      className="bg-gray-100 p-2 rounded-md"
      type="checkbox"
      checked={showHidden}
      onChange={handleShowHiddenChange}
    />
    Show Hidden
  </div>
);

} 
