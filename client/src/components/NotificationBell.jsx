import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiBell } from "react-icons/fi";
import api from "../api/client.js";
import { useI18n } from "../i18n/context.js";
import { formatRelative } from "../lib/format.js";

const POLL_MS = 60_000;

export default function NotificationBell() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const [data, setData] = useState({ notifications: [], unread: 0 });
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const load = useCallback(() => {
    api
      .get("/notifications")
      .then(({ data: response }) => setData(response))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, POLL_MS);
    window.addEventListener("focus", load);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => !ref.current?.contains(event.target) && setOpen(false);
    const onKeyDown = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const openNotification = async (notification) => {
    setOpen(false);
    if (!notification.readAt) {
      setData((current) => ({
        unread: Math.max(0, current.unread - 1),
        notifications: current.notifications.map((n) => (n._id === notification._id ? { ...n, readAt: new Date() } : n)),
      }));
      api.post(`/notifications/${notification._id}/read`).catch(() => {});
    }
    if (notification.link) navigate(notification.link);
  };

  const markAllRead = () => {
    setData((current) => ({ unread: 0, notifications: current.notifications.map((n) => ({ ...n, readAt: n.readAt ?? new Date() })) }));
    api.post("/notifications/read-all").catch(() => {});
  };

  return (
    <div className="user-menu" ref={ref}>
      <button
        type="button"
        className="icon-btn notification-trigger"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <FiBell size={20} aria-hidden="true" />
        {data.unread > 0 && <span className="notification-count">{data.unread > 9 ? "9+" : data.unread}</span>}
        <span className="sr-only">{t("notifications.label", { count: data.unread })}</span>
      </button>
      {open && (
        <div className="user-menu-panel notification-panel">
          <div className="row row--between notification-header">
            <strong>{t("notifications.title")}</strong>
            {data.unread > 0 && (
              <button type="button" className="btn btn--ghost btn--small" onClick={markAllRead}>
                {t("notifications.markAllRead")}
              </button>
            )}
          </div>
          {data.notifications.length === 0 ? (
            <p className="muted small notification-empty">{t("notifications.empty")}</p>
          ) : (
            data.notifications.slice(0, 15).map((notification) => (
              <button
                key={notification._id}
                type="button"
                className={`notification-item ${notification.readAt ? "" : "is-unread"}`}
                onClick={() => openNotification(notification)}
              >
                <span>{t(`notifications.types.${notification.type}`, notification.data)}</span>
                <span className="muted small">{formatRelative(notification.createdAt, locale)}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
