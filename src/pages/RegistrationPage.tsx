import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"
import { useAuthStore } from "../stores/auth.state"
import {API_URL} from "../api"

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

const handleRegister = ({ confirmPassword, ...userData }: RegisterFormValues) => {
  fetch(`${API_URL}/users`)
    .then((res) => res.json())
    .then((users: { email: string }[]) => {
      const isExists = users.some((u) => u.email === userData.email)

      if (isExists) {
        setError("email", {
          message: "Пользователь с таким email уже существует",
        })
        return
      }

      return fetch(`${API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      })
        .then((res) => res.json())
        .then((newUser) => {
          login(newUser)
          navigate("/notes")
        })
    })
}



  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
  <div className="w-full max-w-xs flex flex-col gap-6">
    <h1 className="text-2xl font-semibold text-gray-800 text-center">
      Registration
    </h1>

    <form onSubmit={handleSubmit(handleRegister)} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
  <input
    type="email"
    placeholder="Email"
    {...register("email", { required: true,
    })}
    className={`bg-gray-100 px-3 py-2 rounded-md text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${
      errors.email ? "ring-2 ring-red-400 focus:ring-red-400" : "focus:ring-gray-300"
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
        className={`bg-gray-100 px-3 py-2 rounded-md text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 transition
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
    className={`bg-gray-100 px-3 py-2 rounded-md text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${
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
        disabled={!isValid}
        className="mt-2 bg-gray-800 text-white hover:bg-gray-700 active:bg-gray-900 disabled:opacity-40 disabled:pointer-events-none py-2 rounded-md font-medium cursor-pointer transition"
      >
        Register
      </button>
    </form>
  </div>
</div>
  )
}
