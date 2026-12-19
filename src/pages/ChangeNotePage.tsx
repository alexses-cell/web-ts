import { useForm, type SubmitHandler } from "react-hook-form"
import { useNavigate, useParams } from "react-router"
import {
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query"
import { fetchNote, updateNote, type PaginatedNotes } from "../api"
import type { Note } from "../types"
import { useToastStore } from "../stores/toast.state"

type ChangeNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

export default function ChangeNotePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const addToast = useToastStore((s) => s.addToast)

  const { isLoading, error, data: note } = useQuery<Note>({
    queryKey: ["note", id],
    queryFn: ({ signal }) => fetchNote({ signal, id: id! }),
    enabled: !!id,
  })

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ChangeNoteFormValues>({
    mode: "onBlur",
    values: note
      ? {
          title: note.title,
          content: note.content,
          hidden: note.hidden,
          tags: note.tags.join(", "),
        }
      : undefined,
  })

  const { mutate, isPending } = useMutation({
    mutationFn: updateNote,
    onMutate: async (updatedData) => {
      await queryClient.cancelQueries({ queryKey: ["notes"] })
      await queryClient.cancelQueries({ queryKey: ["note", id] })

      const previousNotes = queryClient.getQueriesData<
        InfiniteData<PaginatedNotes>
      >({ queryKey: ["notes"] })
      const previousNote = queryClient.getQueryData<Note>(["note", id])

      queryClient.setQueryData<Note>(["note", id], (old) =>
        old ? { ...old, ...updatedData } : old
      )

      queryClient.setQueriesData<InfiniteData<PaginatedNotes>>(
        { queryKey: ["notes"] },
        (oldData) => {
          if (!oldData) return oldData
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              data: page.data.map((n) =>
                n.id === updatedData.id ? { ...n, ...updatedData } : n
              ),
            })),
          }
        }
      )

      navigate("/notes")
      addToast(`Заметка "${updatedData.title}" обновлена`)

      return { previousNotes, previousNote }
    },
    onError: (_err, _updatedData, context) => {
      if (context?.previousNote) {
        queryClient.setQueryData(["note", id], context.previousNote)
      }
      context?.previousNotes.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data)
      })
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
      queryClient.invalidateQueries({ queryKey: ["note", id] })
      queryClient.invalidateQueries({ queryKey: ["tags"] })
    },
  })

  const handleFormSubmit: SubmitHandler<ChangeNoteFormValues> = (data) => {
    mutate({
      id: id!,
      title: data.title.trim(),
      content: data.content.trim(),
      hidden: data.hidden,
      tags: data.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => !!tag),
    })
  }

  if (isLoading) return <div className="text-center">Loading...</div>

  if (error)
    return <div className="text-center text-red-500">{error.message}</div>

  if (!note) return <div>No note...</div>

  return (
    <form
      className="w-full max-w-md mx-auto flex flex-col gap-4"
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <div className="w-full">
        <input
          className="w-full bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"
          type="text"
          placeholder="Title"
          {...register("title", {
            validate: (value: string) => {
              return (value?.trim().length ?? 0) > 0
                ? true
                : "Title is required"
            },
          })}
        />
        {errors.title && (
          <p className="text-sm text-red-500 mt-1">{errors.title.message}</p>
        )}
      </div>

      <div className="w-full">
        <textarea
          className="w-full bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"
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
          className="w-full bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition"
          type="text"
          placeholder="Tags"
          {...register("tags", {
            validate: (value: string) => {
              const tags = (value ?? "")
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
        className="w-full bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 py-2 rounded-md font-medium hover:bg-gray-200 dark:hover:bg-gray-700 active:bg-gray-300 dark:active:bg-gray-600 disabled:opacity-30 cursor-pointer transition"
        type="submit"
        disabled={!isValid || isPending}
      >
        Save note
      </button>
    </form>
  )
}
