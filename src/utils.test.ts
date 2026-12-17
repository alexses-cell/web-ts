import {expect, test} from "vitest"
import { mapNoteFromDTO } from "./utils"
import type { NoteDTO } from "./types" 

test("maps dto to note",()=>{
    //AAA-самый попул
    // 1. Arrange
    const now = new Date()
    const noteDTO: NoteDTO = {
    id: "1",
    authorId: "1",
    title: "Test Title",
    content: "Test Content",
    createdAt: new Date().toISOString(),
    hidden: false,
    tags: ["1", "2"],
  }

  //2. Act
  const note = mapNoteFromDTO(noteDTO)

  // 3. Assert
  expect(note.id).toBe(noteDTO.id)
  expect(note.authorId).toBe(noteDTO.authorId)
  expect(note.title).toBe(noteDTO.title)
  expect(note.content).toBe(noteDTO.content)
  expect(note.createdAt.getTime()).toBe(now.getTime()) // не now
  expect(note.hidden).toBe(noteDTO.hidden)
  expect(note.tags).toEqual(noteDTO.tags)
}) // самый тупой код в приложении, каждый может сказать , что он делает
