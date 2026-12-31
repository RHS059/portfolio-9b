import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { model } from "../public/cat-find/reader.mjs"
const predict = model(JSON.parse(readFileSync(new URL("../public/cat-find/english.json", import.meta.url))))
test("tag an author, a multi-word title and an unquoted request", () => {
  const q = predict("Can you track down Pride and Prejudice by Jane Austen for my class?")
  assert.deepEqual([q.intent, q.title, q.author], ["book", "Pride and Prejudice", "Jane Austen"])
  assert.equal(predict("Which branch has The Great Gatsby in stock").title, "The Great Gatsby")
})
test("distinguish follow-up intents", () => {
  assert.equal(predict("Which of those seven has a copy available today?").intent, "stock")
  assert.equal(predict("Which is closest?").intent, "near")
  assert.equal(predict("Can I put this on hold?").intent, "hold")
})
