import { useEffect, useState } from "react"

interface Props {
  placeholder: string
  value: string
  onChange: (value: string) => void
}

export default function Search({
  placeholder,
  value,
  onChange,
}: Props) {
  const [search, setSearch] = useState(value)

  const handleSearchChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearch(e.target.value)
    if (e.target.value.trim() !== value.trim()) {
      onChange(e.target.value.trim())
    }
  }

  useEffect(() => {
    if (search.trim() !== value.trim()) {
      setSearch(value)
    }
  }, [value])

  return (
    <input
      className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder:text-gray-400 border border-transparent dark:border-gray-700 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"
      type="text"
      placeholder={placeholder}
      value={search}
      onChange={handleSearchChange}
    />
  )
}