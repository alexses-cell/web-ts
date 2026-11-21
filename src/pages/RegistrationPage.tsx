import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router"
import { useMutation } from "@tanstack/react-query"
import { useAuthStore } from "../stores/auth.state"
import { registerUser } from "../api"
import ThemeToggle from "../components/ThemeToggle"

type RegisterFormValues = {
  email: string
  password: string
  confirmPassword: string
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()

  const {
  register,
  handleSubmit,
  setError,
  formState: { isValid, errors },
} = useForm<RegisterFormValues>({
  mode: "onChange",
})

const { mutate, isPending } = useMutation({
    mutationFn: registerUser,
    onSuccess: (newUser) => {
      login(newUser)
      navigate("/notes")
    },
    onError: (err: Error) => {
      setError("email", {
        message: err.message,
      })
    },
  })

const handleRegister = ({ confirmPassword, ...userData }: RegisterFormValues) => {
  mutate(userData)
}



  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-xs flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 text-center">
        Registration
      </h1>

      <form onSubmit={handleSubmit(handleRegister)} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
        <input
          type="email"
          placeholder="Email"
          {...register("email", { required: true,
          })}
          className={`bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition          errors.email ? "ring-2 ring-red-400 focus:ring-red-400" : "focus:ring-gray-300"
          }`}
        />
        {errors.email && (
          <span className="text-xs text-red-500">{errors.email.message}</span>
        )}
        </div>
        <input
          type="password"
          placeholder="Password"
          {...register("password", {
            required: true,
            minLength: {
              value: 6,
              message: "Пароль должен быть не короче 6 символов",
            },
            deps: ["confirmPassword"],
          })}
          className={`bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition
        ${errors.password?.message
          ? "ring-2 ring-red-400 focus:ring-red-400" : "focus:ring-gray-300"
        }`}
        />
        <div className="flex flex-col gap-1">
          <input
            type="password"
            placeholder="Confirm Password"
            {...register("confirmPassword", {
              required: true,
              validate: (value, formValues) =>
                value === formValues.password || "Пароли не совпадают",
            })}
            className={`bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-gray-800 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${
              errors.confirmPassword?.message
                ? "ring-2 ring-red-400 focus:ring-red-400"
                : "focus:ring-gray-300"
            }`}
          />
          {errors.confirmPassword && (
            <span className="text-xs text-red-500">
              {errors.confirmPassword.message}
            </span>
          )}
        </div>
      

      <button
        type="submit"
        disabled={!isValid || isPending}
        className="mt-2 bg-gray-800 dark:bg-gray-100 text-white dark:text-gray-900 hover:bg-gray-700 dark:hover:bg-gray-200 active:bg-gray-900 dark:active:bg-gray-300 disabled:opacity-40 disabled:pointer-events-none py-2 rounded-md font-medium cursor-pointer transition"      >
        {isPending ? "Registering..." : "Register"}
      </button>
    </form>
    <Link
      to="/login"
      className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 text-center transition"
    >
    Уже есть аккаунт? Войти
    </Link>
  </div>
</div>
  )
}
