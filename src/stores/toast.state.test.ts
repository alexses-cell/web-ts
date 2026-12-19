import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useToastStore } from "./toast.state"

describe("useToastStore", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useToastStore.setState({ toasts: [] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("adds a toast with default success type", () => {
    useToastStore.getState().addToast("Saved")

    const toasts = useToastStore.getState().toasts
    expect(toasts).toHaveLength(1)
    expect(toasts[0].message).toBe("Saved")
    expect(toasts[0].type).toBe("success")
  })

  it("adds a toast with custom type and removes it manually", () => {
    useToastStore.getState().addToast("Failed", "error")

    const [toast] = useToastStore.getState().toasts
    expect(toast.type).toBe("error")

    useToastStore.getState().removeToast(toast.id)
    expect(useToastStore.getState().toasts).toHaveLength(0)
  })

  it("automatically removes toast after 3000ms", () => {
    useToastStore.getState().addToast("Auto close", "info")
    expect(useToastStore.getState().toasts).toHaveLength(1)

    vi.advanceTimersByTime(3000)
    expect(useToastStore.getState().toasts).toHaveLength(0)
  })
})
