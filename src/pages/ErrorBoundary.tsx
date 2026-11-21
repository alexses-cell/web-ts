import { Link, useRouteError } from "react-router"
import ThemeToggle from "../components/ThemeToggle"

export default function ErrorBoundary() {
  const error = useRouteError() as Error | undefined

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
        Что-то пошло не так
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
        {error?.message || "Произошла непредвиденная ошибка при работе приложения."}
      </p>
      <div className="mt-2 flex gap-3">
        <button
          onClick={() => window.location.reload()}
          className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-100 px-4 py-2 rounded-md font-medium cursor-pointer transition"
        >
          Обновить страницу
        </button>
        <Link
          to="/"
          className="bg-gray-800 dark:bg-gray-100 text-white dark:text-gray-900 hover:bg-gray-700 dark:hover:bg-gray-200 px-4 py-2 rounded-md font-medium transition"
        >
          На главную
        </Link>
      </div>
    </div>
  )
}