import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, renderHook } from "@testing-library/react"
import useDebounced from "./use-debounced"

describe("useDebounced", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("returns initial value immediately and updates after delay", () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounced(value, delay),
      { initialProps: { value: "initial", delay: 500 } }
    )

    expect(result.current).toBe("initial")

    rerender({ value: "updated", delay: 500 })
    expect(result.current).toBe("initial")

    act(() => {
      vi.advanceTimersByTime(499)
    })
    expect(result.current).toBe("initial")

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe("updated")
  })
})
