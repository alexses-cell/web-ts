import { Link, useRouteError } from "react-router"

export default function ErrorBoundary() {
  const error = useRouteError() as Error | undefined

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold text-gray-800">
        Что-то пошло не так
      </h1>
      <p className="text-sm text-gray-500 max-w-sm">
        {error?.message || "Произошла непредвиденная ошибка при работе приложения."}
      </p>
      <div className="mt-2 flex gap-3">
        <button
          onClick={() => window.location.reload()}
          className="bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-800 px-4 py-2 rounded-md font-medium cursor-pointer transition"
        >
          Обновить страницу
        </button>
        <Link
          to="/"
          className="bg-gray-800 text-white hover:bg-gray-700 active:bg-gray-900 px-4 py-2 rounded-md font-medium transition"
        >
          На главную
        </Link>
      </div>
    </div>
  )
}