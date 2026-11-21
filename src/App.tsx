import { createBrowserRouter, Link } from "react-router"
import { RouterProvider } from "react-router/dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import LoginPage from "./pages/LoginPage"
import NotesPage from "./pages/NotesPage"
import Layout from "./pages/Layout"
import CreateNotePage from "./pages/CreateNotePage"
import NotePage from "./pages/NotePage"
import RegistrationPage from "./pages/RegistrationPage"
import ErrorBoundary from "./pages/ErrorBoundary"
import NotFoundPage from "./pages/NotFoundPage"
import ChangeNotePage from "./pages/ChangeNotePage"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import ToastContainer from "./components/ToastContainer"
import ThemeToggle from "./components/ThemeToggle"

const queryClient = new QueryClient()

const router = createBrowserRouter([
  {
    errorElement: <ErrorBoundary />,
    children: [
      {
        path: "/",
        element: (
          <div className="min-h-screen flex flex-col items-center justify-center gap-7 relative">
          <div className="absolute top-4 right-4">
            <ThemeToggle />
          </div>

          <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
            Home page
          </h1>
          
            <div className="flex gap-3">
              <Link
                to="/registration"
                className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 active:bg-gray-300 dark:text-gray-100 px-4 py-2 rounded-md font-medium transition"
              >
                Registration
              </Link>
              <Link
                to="/login"
                className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 active:bg-gray-300 dark:text-gray-100 px-4 py-2 rounded-md font-medium transition"
              >
                Login
              </Link>
            </div>
          </div>
        ),
      },
      {
        path: "/registration",
        element: <RegistrationPage />,
      },
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        element: <Layout />,
        children: [
          {
            path: "/notes",
            element: <NotesPage />,
          },
          {
            path: "/notes/new",
            element: <CreateNotePage />,
          },
          {
            path: "/notes/:id",
            element: <NotePage />,
          },
          {
            path: "/notes/:id/change",
            element: <ChangeNotePage />,
          },
        ],
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
])

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ToastContainer />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}