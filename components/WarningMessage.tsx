export type Message = {
  /** "warning" for input problems (empty, duplicate), "error" for failed requests. */
  kind: "warning" | "error";
  text: string;
};

type Props = {
  message: Message | null;
};

/** Shows a validation warning or a request error below the input. */
export function WarningMessage({ message }: Props) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={`min-h-6 text-sm ${
        message?.kind === "error" ? "text-red-600" : "text-amber-600"
      }`}
    >
      {message?.text}
    </p>
  );
}
