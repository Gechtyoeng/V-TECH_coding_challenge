/** Thrown when a write would create a duplicate todo (same id or same text). */
export class TodoConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TodoConflictError";
  }
}
