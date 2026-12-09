import type { Todo } from "@/lib/todo/types";

type Props = {
  todo: Todo;
  isEditing: boolean;
  /** True while a request for this todo is in progress. */
  isPending: boolean;
  onToggle: (todo: Todo) => void;
  onEdit: (todo: Todo) => void;
  onRemove: (todo: Todo) => void;
};

/**
 * One todo row. Completed todos are struck through.
 * Edit and Remove appear on hover (or keyboard focus, or always on touch screens).
 */
export function TodoItem({
  todo,
  isEditing,
  isPending,
  onToggle,
  onEdit,
  onRemove,
}: Props) {
  return (
    <li
      aria-busy={isPending}
      className={`group flex items-center gap-3 rounded border px-3 py-2 ${
        isEditing ? "border-blue-500" : "border-gray-300"
      } ${isPending ? "opacity-50" : ""}`}
    >
      <span
        className={`flex-1 wrap-break-word ${
          todo.isCompleted ? "text-gray-500 line-through" : ""
        }`}
      >
        {todo.todo}
      </span>

      <div className="flex shrink-0 gap-2 text-sm">
        <div className="flex gap-2 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
          <button
            type="button"
            onClick={() => onEdit(todo)}
            disabled={isPending}
            className="rounded border border-gray-400 px-2 py-1 disabled:cursor-not-allowed"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onRemove(todo)}
            disabled={isPending}
            className="rounded border border-red-400 px-2 py-1 text-red-600 disabled:cursor-not-allowed"
          >
            Remove
          </button>
        </div>
        <button
          type="button"
          onClick={() => onToggle(todo)}
          disabled={isPending}
          className="w-40 rounded border border-gray-400 px-2 py-1 disabled:cursor-not-allowed"
        >
          {todo.isCompleted ? "Mark as Incomplete" : "Mark as Complete"}
        </button>
      </div>
    </li>
  );
}
