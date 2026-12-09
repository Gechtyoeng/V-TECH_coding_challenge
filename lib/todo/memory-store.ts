import { TodoConflictError } from "./errors";
import type { TodoStore } from "./store";
import type { Todo } from "./types";
import { isDuplicateTodo } from "./validation";

/** Dummy data the list starts with. */
const SEED_TODOS: Todo[] = [
  {
    id: "3f1c2a7e-8b4d-4c1a-9e2f-1a2b3c4d5e01",
    todo: "Read the coding challenge requirements",
    isCompleted: true,
    createdAt: "2026-12-08T09:00:00.000Z",
  },
  {
    id: "3f1c2a7e-8b4d-4c1a-9e2f-1a2b3c4d5e02",
    todo: "Build the todo API",
    isCompleted: false,
    createdAt: "2026-12-08T09:05:00.000Z",
  },
  {
    id: "3f1c2a7e-8b4d-4c1a-9e2f-1a2b3c4d5e03",
    todo: "Connect the UI to the API",
    isCompleted: false,
    createdAt: "2026-12-08T09:10:00.000Z",
  },
];

// Kept on globalThis so the data survives hot reloads during `next dev`.
// Data is lost when the server restarts, and is not shared between
// serverless instances in production.
const globalForTodos = globalThis as typeof globalThis & {
  __todoMemoryDb?: Map<string, Todo>;
};

const db = (globalForTodos.__todoMemoryDb ??= new Map(
  SEED_TODOS.map((todo) => [todo.id, todo]),
));

/** Returns a copy, so callers can never change the stored object directly. */
const copy = (todo: Todo): Todo => ({ ...todo });

export const memoryTodoStore: TodoStore = {
  async list() {
    return [...db.values()]
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map(copy);
  },

  async create(todo) {
    if (db.has(todo.id)) {
      throw new TodoConflictError("A todo with this id already exists.");
    }
    if (isDuplicateTodo(todo.todo, [...db.values()])) {
      throw new TodoConflictError("This todo already exists.");
    }
    db.set(todo.id, copy(todo));
    return copy(todo);
  },

  async update(id, changes) {
    const existing = db.get(id);
    if (!existing) return null;

    if (
      changes.todo !== undefined &&
      isDuplicateTodo(changes.todo, [...db.values()], id)
    ) {
      throw new TodoConflictError("This todo already exists.");
    }

    const updated: Todo = { ...existing, ...changes };
    db.set(id, updated);
    return copy(updated);
  },

  async remove(id) {
    const existing = db.get(id);
    if (!existing) return null;
    db.delete(id);
    return copy(existing);
  },
};
