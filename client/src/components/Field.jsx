import { useId } from "react";

/**
 * Label + control + hint/error, wired up for screen readers.
 * `as` is "input" (default), "textarea" or "select"; other props go to the control.
 */
export default function Field({ label, hint, error, as = "input", children, ...props }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const Control = as;
  const className = { input: "input", textarea: "textarea", select: "select" }[as];

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        className={className}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      >
        {children}
      </Control>
      {hint && (
        <span id={`${id}-hint`} className="field-hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-error`} className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}
