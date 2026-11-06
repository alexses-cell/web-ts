interface Props {
  onDelete: () => void
}

export default function DeleteButton({ onDelete }: Props) {
  const handleDelete = (e: React.MouseEvent) => {
  e.preventDefault()
  e.stopPropagation()

  const result = window.confirm(
    "Are you sure you want to delete this note?"
  )
  if (result) {
    onDelete()
  }
}

  return (
    <button type="button" onClick={handleDelete}>
      Delete
    </button>
  )
}
