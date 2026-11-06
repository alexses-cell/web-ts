import { createBrowserRouter, Navigate,Link } from "react-router"
import {RouterProvider } from "react-router/dom"
import {AuthProvider } from "./hooks/useAuthContext"
import LoginPage from "./pages/LoginPage"
import NotesPage from "./pages/NotesPage"
import Layout from "./pages/Layout.tsx"
import CreateNotePage from "./pages/CreateNotePage"
import NotePage from "./pages/NotePage"
import NotePageOld from "./pages/NotePageOld"

// import { AuthProvider } from "./hooks/useAuthContext.tsx"
// import CreateNotePage from "./pages/CreateNotePage.tsx"
// import RegisterPage from "./pages/RegisterPage.tsx"
// import NotePage from "./pages/NotePage.tsx"
// import ChangeNotePage from "./pages/ChangeNotePage.tsx"
// import NotFoundPage from "./pages/NotFoundPage.tsx"
  import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
// import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
  const queryClient = new QueryClient()

const router = createBrowserRouter([
  {
    path: "/",
    element: (<div>
      <div>Home page</div>
      <Link to="/Login">Login</Link></div>
      ),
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
        path:"/notes/new",
        element: <CreateNotePage/>,
      },
      {
        path:"/notes/:id",
        element: <NotePage/>,
      },
      {
        path:"/notes/old/:id",
        element: <NotePageOld/>,
      },
    ],
  },
  // {
  //   path: "/register",
  //   element: <RegisterPage />,
  // },
  // {
  //   path: "/",
  //   element: <Layout />,
  //   children: [
  //     {
  //       path: "",
  //       element: <Navigate to={"/notes"} />,
  //     },
  //     {
  //       path: "/notes",
  //       element: <NotesPage />,
  //     },
  //     {
  //       path: "/notes/new",
  //       element: <CreateNotePage />,
  //     },
  //     {
  //       path: "/notes/:id",
  //       element: <NotePage />,
  //     },
  //     {
  //       path: "/notes/:id/change",
  //       element: <ChangeNotePage />,
  //     },
  //   ],
  // },
  // {
  //   path: "*",
  //   element: <NotFoundPage />,
  // },
])

export default function App() {
  return (
     <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
      {/* <ReactQueryDevtools initialIsOpen={false}></ReactQueryDevtools> */}
    </QueryClientProvider>
  )
}


