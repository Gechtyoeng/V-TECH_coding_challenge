"use client";

import { useRef, useState } from "react";
import { useTodos } from "@/hooks/useTodos";
import type { Todo } from "@/lib/todo/types";
import {
  isDuplicateTodo,
  todoTextKey,
  validateTodoText,
} from "@/lib/todo/validation";
import { TodoInput } from "./TodoInput";
import { TodoList } from "./TodoList";
import { WarningMessage, type Message } from "./WarningMessage";

/**
 * The todo app. One input is used to add, filter and edit todos:
 * - Typing filters the list.
 * - Enter adds a new todo, or saves the todo being edited.
 * - Edit loads a todo's text into the input; Escape cancels.
 */
export function TodoApp() {
  const {
    todos,
    isLoading,
    loadError,
    retryLoad,
    pendingIds,
    addTodo,
    editTodo,
    toggleTodo,
    removeTodo,
  } = useTodos();

  const [inputValue, setInputValue] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const editingTodo = todos.find((t) => t.id === editingId) ?? null;

  // Filter by the input text, except while editing (so the edited todo stays visible).
  const query = editingTodo ? "" : todoTextKey(inputValue);
  const visibleTodos = query
    ? todos.filter((t) => todoTextKey(t.todo).includes(query))
    : todos;

  function resetInput() {
    setInputValue("");
    setEditingId(null);
  }

  function handleChange(value: string) {
    setInputValue(value);
    setMessage(null);
  }

  async function handleSubmit() {
    if (isSubmitting) return;

    const text = validateTodoText(inputValue);
    if (!text.ok) {
      setMessage({ kind: "warning", text: text.error });
      return;
    }

    // Editing without changing the text: nothing to save.
    if (editingTodo && text.value === editingTodo.todo) {
      resetInput();
      return;
    }

    if (isDuplicateTodo(text.value, todos, editingTodo?.id)) {
      setMessage({
        kind: "warning",
        text: `"${text.value}" already exists.`,
      });
      return;
    }

    setIsSubmitting(true);
    const result = editingTodo
      ? await editTodo(editingTodo, text.value)
      : await addTodo(text.value);
    setIsSubmitting(false);

    if (result.ok) {
      resetInput();
      setMessage(null);
    } else {
      setMessage({ kind: "error", text: result.error });
    }
  }

  function handleEdit(todo: Todo) {
    setEditingId(todo.id);
    setInputValue(todo.todo);
    setMessage(null);
    inputRef.current?.focus();
  }

  function handleCancelEdit() {
    resetInput();
    setMessage(null);
  }

  async function handleToggle(todo: Todo) {
    const result = await toggleTodo(todo);
    setMessage(result.ok ? null : { kind: "error", text: result.error });
  }

  async function handleRemove(todo: Todo) {
    const result = await removeTodo(todo);
    if (result.ok && todo.id === editingId) {
      resetInput();
    }
    setMessage(result.ok ? null : { kind: "error", text: result.error });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <TodoInput
          value={inputValue}
          isEditing={editingTodo !== null}
          isSubmitting={isSubmitting}
          inputRef={inputRef}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCancelEdit={handleCancelEdit}
        />
        <WarningMessage message={message} />
      </div>

      <TodoList
        todos={visibleTodos}
        isFiltering={query !== ""}
        isLoading={isLoading}
        loadError={loadError}
        onRetryLoad={retryLoad}
        editingId={editingId}
        pendingIds={pendingIds}
        onToggle={handleToggle}
        onEdit={handleEdit}
        onRemove={handleRemove}
      />
    </div>
  );
}
