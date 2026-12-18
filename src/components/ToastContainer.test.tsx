import { beforeEach, describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import ToastContainer from "./ToastContainer"
import { useToastStore } from "../stores/toast.state"

describe("ToastContainer", () => {
  beforeEach(() => {
    useToastStore.setState({ toasts: [] })
  })

  it("renders nothing when there are no toasts", () => {
    const { container } = render(<ToastContainer />)
    expect(container).toBeEmptyDOMElement()
  })

  it("renders toasts from store and removes toast on click", async () => {
    const user = userEvent.setup()
    useToastStore.setState({
      toasts: [
        { id: "t1", message: "Заметка создана", type: "success" },
        { id: "t2", message: "Ошибка", type: "error" },
      ],
    })

    render(<ToastContainer />)

    expect(screen.getByText("Заметка создана")).toBeInTheDocument()
    expect(screen.getByText("Ошибка")).toBeInTheDocument()

    await user.click(screen.getByText("Заметка создана"))

    expect(screen.queryByText("Заметка создана")).not.toBeInTheDocument()
    expect(screen.getByText("Ошибка")).toBeInTheDocument()
  })
})