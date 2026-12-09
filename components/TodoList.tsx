import type { Todo } from "@/lib/todo/types";
import { TodoItem } from "./TodoItem";

type Props = {
  /** The todos to show*/
  todos: Todo[];
  /** True when the input text is filtering the list. */
  isFiltering: boolean;
  isLoading: boolean;
  loadError: string | null;
  onRetryLoad: () => void;
  editingId: string | null;
  pendingIds: ReadonlySet<string>;
  onToggle: (todo: Todo) => void;
  onEdit: (todo: Todo) => void;
  onRemove: (todo: Todo) => void;
};

/** The todo list, or a loading, error or empty-state message. */
export function TodoList({
  todos,
  isFiltering,
  isLoading,
  loadError,
  onRetryLoad,
  editingId,
  pendingIds,
  onToggle,
  onEdit,
  onRemove,
}: Props) {
  if (isLoading) {
    return <p className="text-gray-500">Loading todos…</p>;
  }

  if (loadError) {
    return (
      <div className="flex items-center gap-3 text-red-600">
        <p>{loadError}</p>
        <button
          type="button"
          onClick={onRetryLoad}
          className="rounded border border-red-400 px-2 py-1 text-sm"
        >
          Try again
        </button>
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <p className="text-gray-500">
        {isFiltering
          ? "No result. Create a new one instead!"
          : "No todos yet. Add one above!"}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          isEditing={todo.id === editingId}
          isPending={pendingIds.has(todo.id)}
          onToggle={onToggle}
          onEdit={onEdit}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
}
