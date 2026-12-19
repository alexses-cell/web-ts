import type { Meta, StoryObj } from "@storybook/react-vite"
import { withRouter } from "storybook-addon-remix-react-router"
import { expect, fn } from "storybook/test"

import NoteCard from "../components/NoteCard"
import { useFavoritesStore } from "../stores/favorites.state"

const FIXED_DATE = new Date("2026-01-15T12:00:00.000Z")

const baseNote = {
  id: "1",
  title: "Test Note Title",
  content: `This is my note body.\nIt can be long and detailed.`,
  createdAt: FIXED_DATE,
  authorId: "1",
  hidden: false,
  tags: ["tag1", "tag2"],
}

const meta = {
  title: "Notes/NoteCard",
  component: NoteCard,
  decorators: [withRouter()],
  beforeEach: () => {
    const prevIds = useFavoritesStore.getState().noteIds
    useFavoritesStore.setState({ noteIds: [] })
    return () => {
      useFavoritesStore.setState({ noteIds: prevIds })
    }
  },
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
  argTypes: {
    note: { control: "object" },
  },
  args: {
    note: baseNote,
    onDelete: fn(),
  },
} satisfies Meta<typeof NoteCard>

export default meta
type Story = StoryObj<typeof meta>

export const Card: Story = {}

export const Hidden: Story = {
  args: {
    note: {
      ...baseNote,
      hidden: true,
    },
  },
}

export const Favorite: Story = {
  args: {
    note: {
      ...baseNote,
      id: "favorite",
    },
  },
  play: async ({ canvas, userEvent }) => {
    const favoriteBtn = canvas.getByTestId("favorite-btn-favorite")
    await userEvent.click(favoriteBtn)
    await expect(favoriteBtn).toHaveTextContent("⭐")
  },
}