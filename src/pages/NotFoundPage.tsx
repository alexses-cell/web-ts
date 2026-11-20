import { Link } from "react-router"

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="text-6xl font-bold text-gray-300">404</span>
      <h1 className="text-2xl font-semibold text-gray-800">
        Страница не найдена
      </h1>
      <p className="text-sm text-gray-500 max-w-xs">
        Возможно, она была удалена или вы ввели неверный адрес.
      </p>
      <Link
        to="/"
        className="mt-2 bg-gray-800 text-white hover:bg-gray-700 active:bg-gray-900 px-4 py-2 rounded-md font-medium transition"
      >
        На главную
      </Link>
    </div>
  )
}