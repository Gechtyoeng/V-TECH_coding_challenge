import type { KeyboardEvent, Ref } from "react";
import { TODO_MAX_LENGTH } from "@/lib/todo/validation";

type Props = {
  value: string;
  isEditing: boolean;
  isSubmitting: boolean;
  inputRef: Ref<HTMLInputElement>;
  onChange: (value: string) => void;
  /** Called when the user presses Enter. */
  onSubmit: () => void;
  /** Called when the user presses Escape while editing. */
  onCancelEdit: () => void;
};

/**
 * The single text input used to add, filter and edit todos.
 * Enter adds (or saves when editing), Escape cancels editing.
 */
export function TodoInput({
  value,
  isEditing,
  isSubmitting,
  inputRef,
  onChange,
  onSubmit,
  onCancelEdit,
}: Props) {
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Enter") {
      event.preventDefault();
      onSubmit();
    } else if (event.key === "Escape" && isEditing) {
      event.preventDefault();
      onCancelEdit();
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        // readOnly instead of disabled, so the input keeps focus while saving.
        readOnly={isSubmitting}
        aria-busy={isSubmitting}
        maxLength={TODO_MAX_LENGTH}
        placeholder={isEditing ? "Edit todo…" : "What needs to be done?"}
        aria-label={isEditing ? "Edit todo" : "Add or filter todos"}
        autoFocus
        className="w-full rounded border border-gray-400 px-3 py-2 read-only:opacity-60"
      />
      <p className="text-xs text-gray-500">
        {isSubmitting
          ? "Saving…"
          : isEditing
            ? "Editing: press Enter to save."
            : "Type to filter, press Enter to add."}
      </p>
    </div>
  );
}
