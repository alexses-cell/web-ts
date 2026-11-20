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
      <header className="bg-gray-100 p-4 md:p-8 lg:p-12 flex items-center justify-between">
        <div>
          <Link className="text-lg font-bold" to="/notes">
            Notes
          </Link>
        </div>
        <div>
          <button 
          className="text-sm text-gray-700 bg-red-100 p-2 rounded-md active:bg-red-300 hover:bg-red-200 disabled:opacity-20"
          onClick={() => logout()}>
            Logout
          </button>
        </div>
      </header>
      <main className="p-4 md:p=8 lg:p-12">
        <Outlet />
      </main>
    </>
  )
}

// function useAuthState(): { user: any; logout: any } {
//   throw new Error("Function not implemented.")
// }

