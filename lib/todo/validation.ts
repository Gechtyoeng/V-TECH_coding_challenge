import type { Todo, UpdateTodoInput, ValidationResult } from "./types";

/**
 * Validation rules shared by the UI and the API, so both always agree on
 * what counts as an empty or duplicate todo.
 */

export const TODO_MAX_LENGTH = 200;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Trims the text and collapses repeated whitespace. */
export function normalizeTodoText(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

/** True when the text is empty or only whitespace. */
export function isEmptyTodo(text: string): boolean {
  return normalizeTodoText(text) === "";
}

/** Key used to compare todos: "Buy milk" and " buy  MILK " are the same todo. */
export function todoTextKey(text: string): string {
  return normalizeTodoText(text).toLowerCase();
}

/**
 * True when another todo already has the same text.
 * Pass `excludeId` when editing, so a todo is not a duplicate of itself.
 */
export function isDuplicateTodo(
  text: string,
  todos: readonly Todo[],
  excludeId?: string,
): boolean {
  const key = todoTextKey(text);
  return todos.some((t) => t.id !== excludeId && todoTextKey(t.todo) === key);
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Checks the todo text and returns it normalized, or an error message. */
export function validateTodoText(value: unknown): ValidationResult<string> {
  if (typeof value !== "string") {
    return { ok: false, error: "Todo text must be a string." };
  }
  const text = normalizeTodoText(value);
  if (text === "") {
    return { ok: false, error: "Todo cannot be empty." };
  }
  if (text.length > TODO_MAX_LENGTH) {
    return {
      ok: false,
      error: `Todo cannot be longer than ${TODO_MAX_LENGTH} characters.`,
    };
  }
  return { ok: true, value: text };
}

/**
 * Validates the body of `POST /api/todo`.
 * Expected: { id: uuid, todo: string, isCompleted?: boolean, createdAt?: timestamp }
 * `isCompleted` defaults to false and `createdAt` defaults to now.
 */
export function parseCreateTodoBody(body: unknown): ValidationResult<Todo> {
  if (!isRecord(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  if (!isUuid(body.id)) {
    return { ok: false, error: "Field 'id' must be a valid UUID." };
  }

  const text = validateTodoText(body.todo);
  if (!text.ok) return text;

  if (body.isCompleted !== undefined && typeof body.isCompleted !== "boolean") {
    return { ok: false, error: "Field 'isCompleted' must be a boolean." };
  }

  let createdAt = new Date().toISOString();
  if (body.createdAt !== undefined) {
    const time =
      typeof body.createdAt === "string" || typeof body.createdAt === "number"
        ? new Date(body.createdAt).getTime()
        : NaN;
    if (Number.isNaN(time)) {
      return { ok: false, error: "Field 'createdAt' must be a valid timestamp." };
    }
    createdAt = new Date(time).toISOString();
  }

  return {
    ok: true,
    value: {
      id: body.id,
      todo: text.value,
      isCompleted: body.isCompleted ?? false,
      createdAt,
    },
  };
}

/**
 * Validates the body of `PUT /api/todo/{id}`.
 * Accepts the full todo object from the spec, or only the fields to change
 * (`todo` and/or `isCompleted`). `id` and `createdAt` cannot be changed.
 */
export function parseUpdateTodoBody(
  body: unknown,
  id: string,
): ValidationResult<UpdateTodoInput> {
  if (!isRecord(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  if (body.id !== undefined && body.id !== id) {
    return { ok: false, error: "Field 'id' does not match the URL." };
  }

  const changes: UpdateTodoInput = {};

  if (body.todo !== undefined) {
    const text = validateTodoText(body.todo);
    if (!text.ok) return text;
    changes.todo = text.value;
  }

  if (body.isCompleted !== undefined) {
    if (typeof body.isCompleted !== "boolean") {
      return { ok: false, error: "Field 'isCompleted' must be a boolean." };
    }
    changes.isCompleted = body.isCompleted;
  }

  if (changes.todo === undefined && changes.isCompleted === undefined) {
    return {
      ok: false,
      error: "Provide at least one field to update: 'todo' or 'isCompleted'.",
    };
  }

  return { ok: true, value: changes };
}
