import {
  useForm,
  type SubmitHandler,
} from "react-hook-form"
import { useNavigate} from "react-router"
import { useAuthStore } from "../stores/auth.state"
import { API_URL,} from "../api"
import type { Note } from "../types"


type CreateNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

export default function CreateNotePage() {
  const user = useAuthStore(s => s.user)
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
        fetch(`${API_URL}/notes`, {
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
      className="w-full max-w-md mx-auto flex flex-col gap-4"
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <div className="w-full">
        <input
          className="w-full bg-gray-100 px-3 py-2 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-300 transition"
          type="text"
          placeholder="Title"
          {...register("title", {
            validate: (value: string) => {
              return value.trim().length > 0 ? true : "Title is required"
            },
          })}
        />
        {errors.title && (
          <p className="text-sm text-red-500 mt-1">{errors.title.message}</p>
        )}
      </div>

      <div className="w-full">
        <textarea
          className="w-full bg-gray-100 px-3 py-2 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-300 transition"
          placeholder="Content"
          rows={6}
          {...register("content")}
        />
        {errors.content && (
          <p className="text-sm text-red-500 mt-1">{errors.content.message}</p>
        )}
      </div>

      <div className="w-full">
        <input
          className="w-full bg-gray-100 px-3 py-2 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-300 transition"
          type="text"
          placeholder="Tags"
          {...register("tags", {
            validate: (value: string) => {
              const tags = value
                .trim()
                .split(",")
                .map((tag) => tag.trim())
                .filter((tag) => !!tag)
              return tags.length > 5 ? "You can only add 5 tags" : true
            },
          })}
        />
        {errors.tags && (
          <p className="text-sm text-red-500 mt-1">{errors.tags.message}</p>
        )}
      </div>

      <label className="flex items-center gap-2 cursor-pointer self-start">
        <input type="checkbox" {...register("hidden")} />
        Hidden
      </label>

      <button
        className="w-full bg-gray-100 py-2 rounded-md font-medium active:bg-gray-300 hover:bg-gray-200 disabled:opacity-20 cursor-pointer transition"
        type="submit"
        disabled={!isValid}
      >
        Save note
      </button>
    </form>
  )
}
