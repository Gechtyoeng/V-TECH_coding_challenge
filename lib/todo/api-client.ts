import type { Todo } from "./types";

/**
 * Typed wrappers around the /api/todo endpoints, used by the browser.
 * Components never call fetch directly.
 */

/** Error from the API, carrying the server's message and HTTP status. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof data.error === "string"
        ? data.error
        : `Request failed with status ${response.status}.`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

/** GET /api/todo */
export function fetchTodos(): Promise<Todo[]> {
  return request<Todo[]>("/api/todo", { cache: "no-store" });
}

/** POST /api/todo, returns the saved todo. */
export function createTodo(todo: Todo): Promise<Todo> {
  return request<Todo>("/api/todo", {
    method: "POST",
    body: JSON.stringify(todo),
  });
}

/** PUT /api/todo/{id} with the full todo object, returns the saved todo. */
export function updateTodo(todo: Todo): Promise<Todo> {
  return request<Todo>(`/api/todo/${encodeURIComponent(todo.id)}`, {
    method: "PUT",
    body: JSON.stringify(todo),
  });
}

/** DELETE /api/todo/{id}, returns the deleted todo. */
export function deleteTodo(id: string): Promise<Todo> {
  return request<Todo>(`/api/todo/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

/** Turns any thrown value into a message that can be shown to the user. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof TypeError) {
    return "Could not reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}
