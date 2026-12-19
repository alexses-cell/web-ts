import type { Meta, StoryObj } from "@storybook/react-vite"
import { withRouter } from "storybook-addon-remix-react-router"
import { fn } from "storybook/test"

import NotesList from "../components/NotesList"
import { useFavoritesStore } from "../stores/favorites.state"

const FIXED_DATE = new Date("2026-01-15T12:00:00.000Z")

const meta = {
  title: "Notes/NotesList",
  component: NotesList,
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
    isLoading: { control: "boolean" },
    error: { control: "object" },
    notes: { control: "object" },
    hasNextPage: { control: "boolean" },
    isFetchingNextPage: { control: "boolean" },
  },
  args: {
    fetchNextPage: fn(),
    onDelete: fn(),
    isLoading: false,
    error: null,
    hasNextPage: false,
    isFetchingNextPage: false,
    notes: [
      {
        id: "1",
        title: "Test Note Title",
        content: `This is my note body.\nIt can be long and detailed.`,
        createdAt: FIXED_DATE,
        authorId: "1",
        hidden: true,
        tags: ["tag1", "tag2"],
      },
      {
        id: "2",
        title: "Test Note Title",
        content: `This is my note body.\nIt can be long and detailed.`,
        createdAt: FIXED_DATE,
        authorId: "1",
        hidden: false,
        tags: ["tag1", "tag2"],
      },
    ],
  },
} satisfies Meta<typeof NotesList>

export default meta
type Story = StoryObj<typeof meta>

export const List: Story = {}

export const Loading: Story = {
  args: {
    isLoading: true,
  },
}

export const WithError: Story = {
  args: {
    error: new Error("Test error"),
  },
}

export const Empty: Story = {
  args: {
    notes: [],
  },
}

export const HasNextPage: Story = {
  args: {
    hasNextPage: true,
  },
}