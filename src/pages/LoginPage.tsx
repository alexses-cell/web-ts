import { useForm } from "react-hook-form"
import { Link,useNavigate } from "react-router"
import { useAuthStore} from "../stores/auth.state"
import {API_URL} from "../api"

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

  const handleLogin = (data: LoginFormValues) => {
  fetch(`${API_URL}/users`)
    .then((res) => res.json())
    .then((users: { id: string; email: string; password: string }[]) => {
      const user = users.find(
        (u) => u.email === data.email && String(u.password) === data.password
      )

      if (user) {
        login(user)
        navigate("/notes")
      } else {
        setError("root", {
        message: "Неверный email или пароль",
        })
      }
    })
}



  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-xs flex flex-col gap-6">
        <h1 className="text-2xl font-semibold text-gray-800 text-center">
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
            className={`bg-gray-100 px-3 py-2 rounded-md text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${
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
            className={`bg-gray-100 px-3 py-2 rounded-md text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${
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
            disabled={!isValid}
            className="mt-2 bg-gray-800 text-white hover:bg-gray-700 active:bg-gray-900 disabled:opacity-40 disabled:pointer-events-none py-2 rounded-md font-medium cursor-pointer transition"
          >
            Login
          </button>
        </form>
        <Link
          to="/registration"
          className="text-sm text-gray-500 hover:text-gray-900 text-center transition"
        >
          Нет аккаунта? Зарегистрироваться
        </Link>
      </div>
    </div>  
  )
}
