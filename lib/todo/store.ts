// import { memoryTodoStore } from "./memory-store";
import { supabaseTodoStore } from "./supabase-store";
import type { Todo, UpdateTodoInput } from "./types";

/**
 * Storage used by the API routes. The routes only depend on this interface,
 * so the storage (in-memory now, a cloud database later) can be swapped
 * without changing the API or the UI.
 */
export interface TodoStore {
  /** All todos, oldest first. */
  list(): Promise<Todo[]>;
  /** Saves a new todo. Throws TodoConflictError on a duplicate id or text. */
  create(todo: Todo): Promise<Todo>;
  /** Returns the updated todo, or null if it does not exist. Throws TodoConflictError on duplicate text. */
  update(id: string, changes: UpdateTodoInput): Promise<Todo | null>;
  /** Returns the deleted todo, or null if it does not exist. */
  remove(id: string): Promise<Todo | null>;
}

// export function getTodoStore(): TodoStore {
//   return memoryTodoStore;
// }
export function getTodoStore(): TodoStore {
  return supabaseTodoStore;
}