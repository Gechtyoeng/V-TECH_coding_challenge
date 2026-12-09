import { useCallback, useEffect, useState } from "react";
import {
  createTodo,
  deleteTodo,
  fetchTodos,
  getErrorMessage,
  updateTodo,
} from "@/lib/todo/api-client";
import type { Todo } from "@/lib/todo/types";
import { normalizeTodoText } from "@/lib/todo/validation";
import { useTodoRealtime } from "./useTodoRealTime";
/** Returns a copy of the list with the todo that has the same id replaced. */
const replaceById = (todos: Todo[], saved: Todo) =>
  todos.map((t) => (t.id === saved.id ? saved : t));

/** Outcome of an action, so the UI can show the error or clear the input. */
export type ActionResult = { ok: true } | { ok: false; error: string };

/**
 * Loads todos from the API and exposes actions to change them.
 *
 * Each action waits for the server to confirm, then updates the list from
 * the server's response. If the request fails, the list is left unchanged
 * and the error is returned.
 */
export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  /** Ids of todos with a request in progress (their buttons are disabled). */
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const loadTodos = useCallback(() => {
    fetchTodos()
      .then((data) => {
        setTodos(data);
        setLoadError(null);
      })
      .catch((error: unknown) => setLoadError(getErrorMessage(error)))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  useTodoRealtime({
    onChange: loadTodos,
  });

  /** Tries loading again after an error. */
  const retryLoad = useCallback(() => {
    setIsLoading(true);
    setLoadError(null);
    loadTodos();
  }, [loadTodos]);

  const setPending = useCallback((id: string, pending: boolean) => {
    setPendingIds((prev) => {
      const next = new Set(prev);
      if (pending) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  /** Runs a request for one todo, marking it as pending while it runs. */
  const runForTodo = useCallback(
    async (id: string, run: () => Promise<void>): Promise<ActionResult> => {
      setPending(id, true);
      try {
        await run();
        return { ok: true };
      } catch (error) {
        return { ok: false, error: getErrorMessage(error) };
      } finally {
        setPending(id, false);
      }
    },
    [setPending],
  );

  const addTodo = useCallback(async (text: string): Promise<ActionResult> => {
    try {
      const created = await createTodo({
        id: crypto.randomUUID(),
        todo: normalizeTodoText(text),
        isCompleted: false,
        createdAt: new Date().toISOString(),
      });
      setTodos((prev) => [...prev, created]);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error) };
    }
  }, []);

  const editTodo = useCallback(
    (todo: Todo, text: string) =>
      runForTodo(todo.id, async () => {
        const saved = await updateTodo({
          ...todo,
          todo: normalizeTodoText(text),
        });
        setTodos((prev) => replaceById(prev, saved));
      }),
    [runForTodo],
  );

  const toggleTodo = useCallback(
    (todo: Todo) =>
      runForTodo(todo.id, async () => {
        const saved = await updateTodo({
          ...todo,
          isCompleted: !todo.isCompleted,
        });
        setTodos((prev) => replaceById(prev, saved));
      }),
    [runForTodo],
  );

  const removeTodo = useCallback(
    (todo: Todo) =>
      runForTodo(todo.id, async () => {
        await deleteTodo(todo.id);
        setTodos((prev) => prev.filter((t) => t.id !== todo.id));
      }),
    [runForTodo],
  );

  return {
    todos,
    isLoading,
    loadError,
    retryLoad,
    pendingIds,
    addTodo,
    editTodo,
    toggleTodo,
    removeTodo,
  };
}
