import { useForm } from "react-hook-form"
import { Link,useNavigate } from "react-router"
import { useMutation } from "@tanstack/react-query"
import { useAuthStore} from "../stores/auth.state"
import { loginUser } from "../api"
import ThemeToggle from "../components/ThemeToggle"

type LoginFormValues = {
  email: string
  password: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  

  const { 
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: {isValid,errors}
} = 
  useForm<LoginFormValues>({
    mode: "onChange",
  })

  const { mutate, isPending } = useMutation({
    mutationFn: loginUser,
    onSuccess: (user) => {
      login(user)
      navigate("/notes")
    },
    onError: (err: Error) => {
      setError("root", {
        message: err.message,
      })
    },
  })

  const handleLogin = (data: LoginFormValues) => {
  mutate(data)
}



  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>      
      <div className="w-full max-w-xs flex flex-col gap-6">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 text-center">
          Login
        </h1>

        <form onSubmit={handleSubmit(handleLogin)} className="flex flex-col gap-3">
          <input
            type="email"
            placeholder="Email"
            {...register("email", { 
              required: true,
              onChange: () => clearErrors("root"),
            })}
            className={`bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${
              errors.root
                ? "ring-2 ring-red-400 focus:ring-red-400"
                : "focus:ring-gray-300"
            }`}
          />
          <input
            type="password"
            placeholder="Password"
            {...register("password", { 
              required: true,
              onChange: () => clearErrors("root"),
            })}
            className={`bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${
              errors.root
                ? "ring-2 ring-red-400 focus:ring-red-400"
                : "focus:ring-gray-300"
            }`}          
          />
          {errors.root?.message && (
            <span className="text-xs text-red-500 text-center">
              {errors.root.message}
            </span>
          )}
          <button
            type="submit"
            disabled={!isValid || isPending}
            className="mt-2 bg-gray-800 dark:bg-gray-100 text-white dark:text-gray-900 hover:bg-gray-700 dark:hover:bg-gray-200 active:bg-gray-900 dark:active:bg-gray-300 disabled:opacity-40 disabled:pointer-events-none py-2 rounded-md font-medium cursor-pointer transition"          >
            {isPending ? "Logging in..." : "Login"}
          </button>
        </form>
        <Link
          to="/registration"
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 text-center transition"
        >
          Нет аккаунта? Зарегистрироваться
        </Link>
      </div>
    </div>  
  )
}
