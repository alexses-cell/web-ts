import {
  useForm,
  type SubmitHandler,
} from "react-hook-form"
import { useNavigate} from "react-router"
import { useAuthStore } from "../stores/auth.state"
import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query"
import { createNote, type PaginatedNotes } from "../api"
import type { Note } from "../types"
import { useToastStore } from "../stores/toast.state"


type CreateNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

export default function CreateNotePage() {
  
  const user = useAuthStore(s => s.user)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const addToast = useToastStore((s) => s.addToast)
  
  const { 
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid }
  } = useForm<CreateNoteFormValues>({ 
    mode: "onBlur",
  })

  const { mutate, isPending } = useMutation({
    mutationFn: createNote,
    onMutate: async (newNote) => {
      await queryClient.cancelQueries({ queryKey: ["notes"] })

      const previousNotes = queryClient.getQueriesData<
        InfiniteData<PaginatedNotes>
      >({ queryKey: ["notes"] })

      const optimisticNote: Note = {
        ...newNote,
        id: `temp-${Date.now()}`,
      }

      queryClient.setQueriesData<InfiniteData<PaginatedNotes>>(
        { queryKey: ["notes"] },
        (oldData) => {
          if (!oldData || oldData.pages.length === 0) return oldData
          return {
            ...oldData,
            pages: oldData.pages.map((page, index) =>
              index === 0
                ? { ...page, data: [optimisticNote, ...page.data] }
                : page
            ),
          }
        }
      )

      reset()
      navigate("/notes")
      addToast(`Заметка "${newNote.title}" создана`)

      return { previousNotes }
    },
    onError: (_err, _newNote, context) => {
      context?.previousNotes.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data)
      })
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
    },
  })

  const handleFormSubmit: SubmitHandler<
    CreateNoteFormValues
  > = (data) => {
      const note: Omit<Note, "id">={
      authorId: user!.id,
      title: data.title.trim(),
      content: data.content.trim(),
      createdAt: new Date(),
      hidden: data.hidden,
      tags: data.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => !!tag),
    }
    mutate(note)
    }

  return (
    <form
      className="w-full max-w-md mx-auto flex flex-col gap-4"
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <div className="w-full">
        <input
          className="w-full bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"          type="text"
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
          className="w-full bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"          placeholder="Content"
          rows={6}
          {...register("content")}
        />
        {errors.content && (
          <p className="text-sm text-red-500 mt-1">{errors.content.message}</p>
        )}
      </div>

      <div className="w-full">
        <input
          className="w-full bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"          type="text"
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

      <label className="flex items-center gap-2 cursor-pointer self-start text-gray-700 dark:text-gray-300">
        <input type="checkbox" {...register("hidden")} />
        Hidden
      </label>

      <button
        className="w-full bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 py-2 rounded-md font-medium hover:bg-gray-200 dark:hover:bg-gray-700 active:bg-gray-300 dark:active:bg-gray-600 disabled:opacity-30 cursor-pointer transition"        type="submit"
        disabled={!isValid || isPending}
      >
        Save note
      </button>
    </form>
  )
}
