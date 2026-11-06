import type { Note } from "../types"
import {
  useForm,
  type SubmitHandler,
} from "react-hook-form"
import { useAuthContext } from "../hooks/useAuthContext"
import { useNavigate } from "react-router"


type CreateNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

export default function CreateNotePage() {
  const { user } = useAuthContext()
  const navigate = useNavigate()
  
  const { 
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid }
  } = useForm<CreateNoteFormValues>({ 
    mode: "onBlur",
  })

  const handleFormSubmit: SubmitHandler<
    CreateNoteFormValues
  > = (data) => {
      const note={
      authorId: user!.id,
      title: data.title.trim(),
      content: data.content.trim(),
      createdAt: new Date(),
      hidden: data.hidden,
      tags: data.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => !!tag),
    } satisfies Omit<Note, "id">
        fetch("http://localhost:3000/notes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(note),
        })
            .then(() =>{
                reset()
                navigate("/notes")
            })
    }

  return (
    <form
      className="flex flex-col gap-4 items-center"
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <div>
        <input
          className="bg-gray-100 p-2 rounded-md"
          type="text"
          placeholder="Title"
          {...register("title", {
            validate: (value: string) => {
              return value.trim().length > 0
                ? true
                : "Title is required"
            },
          })}
        />
        {errors.title && (
          <p className="text-red-500">{errors.title.message}</p>
        )}
      </div>
      <div>
        <textarea
          className="bg-gray-100 p-2 rounded-md"
          placeholder="Content"
          {...register("content")}
        />
        {errors.content && (
          <p className="text-red-500">{errors.content.message}</p>
        )}
      </div>

      <div>
        <input
          className="bg-gray-100 p-2 rounded-md"
          type="text"
          placeholder="Tags"
          {...register("tags", {
            validate: (value: string) => {
              const tags = value
                .trim()
                .split(",")
                .map((tag) => tag.trim())
                .filter((tag) => !!tag)
              return tags.length > 5
                ? "You can only add 5 tags"
                : true
            },
          })}
        />
        {errors.tags && (
          <p className="text-red-500">{errors.tags.message}</p>
        )}
      </div>

      <div>
        <label className="flex items-center gap-2">
          <input type="checkbox" {...register("hidden")} />
          Hidden
        </label>
      </div>
      <button
        className="bg-gray-100 p-2 rounded-md active:bg-gray-300 hover:bg-gray-200 disabled:opacity-20"
        type="submit"
        disabled={!isValid}
      >
        Add note
      </button>
    </form>
  )
}
