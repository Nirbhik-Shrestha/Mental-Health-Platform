import { useCallback, useMemo, useRef, useState } from "react";
import { ToastContext } from "./toast.js";
import { useT } from "../i18n/context.js";

const DURATION_MS = 4500;

export default function ToastProvider({ children }) {
  const t = useT();
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => setToasts((current) => current.filter((toast) => toast.id !== id)), []);

  const push = useCallback(
    (message, kind) => {
      const id = ++nextId.current;
      setToasts((current) => [...current.slice(-2), { id, message, kind }]);
      setTimeout(() => dismiss(id), DURATION_MS);
    },
    [dismiss]
  );

  const toast = useMemo(() => {
    const show = (message) => push(message, "info");
    show.error = (message) => push(message, "error");
    return show;
  }, [push]);

  return (
    <ToastContext value={toast}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map(({ id, message, kind }) => (
          <div key={id} className={`toast ${kind === "error" ? "toast--error" : ""}`}>
            <span>{message}</span>
            <button type="button" onClick={() => dismiss(id)} aria-label={t("common.dismiss")}>
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext>
  );
}
