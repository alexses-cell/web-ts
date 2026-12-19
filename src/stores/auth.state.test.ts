import { beforeEach, describe, expect, it } from "vitest"
import { useAuthStore } from "./auth.state"
import type { User } from "../types"

const mockUser: User = {
  id: "1",
  email: "test@example.com",
  password: "secret",
}

describe("useAuthStore", () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.setState({ user: null })
  })

  it("logs in a user and stores it in state", () => {
    useAuthStore.getState().login(mockUser)
    expect(useAuthStore.getState().user).toEqual(mockUser)
  })

  it("logs out a user and clears state", () => {
    useAuthStore.getState().login(mockUser)
    useAuthStore.getState().logout()
    expect(useAuthStore.getState().user).toBeNull()
  })
})
