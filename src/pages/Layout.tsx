import ThemeToggle from "../components/ThemeToggle"
import { useAuthStore } from "../stores/auth.state"
import { Link, Navigate, Outlet } from "react-router"

export default function Layout() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  if (!user) {
    return <Navigate to="/login" />
  }

  return (
    <>
      <header className="border-b border-gray-200 dark:border-gray-800 px-4 py-3 mb-6">
        <nav className="w-full flex items-center justify-between gap-4">
          <Link
            to="/notes"
            className="text-xl font-bold text-gray-800 dark:text-gray-100 hover:text-gray-600 dark:hover:text-gray-300 transition"
          >
            Notes
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => logout()}
              className="px-3 py-1.5 rounded-md border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700 text-sm font-medium cursor-pointer transition"
              >Logout
            </button>
          </div>
        </nav>
      </header>
      <main className="border-b border-gray-200 dark:border-gray-800">
        <Outlet />
      </main>
    </>
  )
}

// function useAuthState(): { user: any; logout: any } {
//   throw new Error("Function not implemented.")
// }

