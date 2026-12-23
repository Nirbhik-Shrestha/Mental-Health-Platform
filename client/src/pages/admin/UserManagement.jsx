import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageLoader from "../../components/PageLoader.jsx";
import api, { errorMessage } from "../../api/client.js";
import { useAuth } from "../../context/auth.js";
import { useI18n } from "../../i18n/context.js";
import { useToast } from "../../context/toast.js";
import { formatDate, formatDay } from "../../lib/format.js";
import "./AdminDashboard.css";

const ROLES = ["user", "counselor", "admin"];

export default function UserManagement() {
  const { user: me } = useAuth();
  const { t, locale } = useI18n();
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api
      .get("/admin/users")
      .then(({ data }) => setUsers(data.users))
      .catch((error) => {
        setUsers([]);
        toast.error(errorMessage(error, t("errors.load")));
      });
  }, [t, toast]);

  const changeRole = async (target, role) => {
    if (!window.confirm(t("admin.users.confirmRole", { name: target.username, role: t(`roles.${role}`) }))) return;
    try {
      await api.patch(`/admin/users/${target._id}/role`, { role });
      setUsers((current) => current.map((u) => (u._id === target._id ? { ...u, role } : u)));
      toast(t("admin.users.roleChanged"));
    } catch (error) {
      toast.error(errorMessage(error, t("errors.generic")));
    }
  };

  const remove = async (target) => {
    if (!window.confirm(t("admin.users.confirmDelete", { name: target.username }))) return;
    try {
      await api.delete(`/admin/users/${target._id}`);
      setUsers((current) => current.filter((u) => u._id !== target._id));
      toast(t("admin.users.deleted"));
    } catch (error) {
      toast.error(errorMessage(error, t("errors.generic")));
    }
  };

  const query = search.trim().toLowerCase();
  const visible = (users ?? []).filter(
    (u) => !query || u.username.toLowerCase().includes(query) || u.email.toLowerCase().includes(query)
  );

  return (
    <div className="page">
      <Link to="/admin" className="admin-back">
        ← {t("admin.back")}
      </Link>
      <header className="page-header page-header--row">
        <div>
          <h1>{t("admin.sections.users.title")}</h1>
          <p>{users && t("admin.users.count", { count: users.length })}</p>
        </div>
        <input
          type="search"
          className="input"
          style={{ maxWidth: 280 }}
          placeholder={t("admin.users.search")}
          aria-label={t("admin.users.search")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </header>

      {!users ? (
        <PageLoader />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t("admin.users.username")}</th>
                <th scope="col">{t("admin.users.email")}</th>
                <th scope="col">{t("admin.users.role")}</th>
                <th scope="col">{t("admin.users.joined")}</th>
                <th scope="col">{t("admin.users.lastCheckIn")}</th>
                <th scope="col">
                  <span className="sr-only">{t("admin.users.actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((u) => {
                const isMe = u._id === me._id;
                return (
                  <tr key={u._id}>
                    <td>
                      {u.username} {isMe && <span className="badge">{t("forum.you")}</span>}
                    </td>
                    <td>
                      {u.email} {!u.emailVerified && <span className="badge badge--accent">{t("admin.users.unverified")}</span>}
                    </td>
                    <td>
                      <select
                        className="select"
                        value={u.role}
                        disabled={isMe}
                        aria-label={t("admin.users.roleFor", { name: u.username })}
                        onChange={(event) => changeRole(u, event.target.value)}
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {t(`roles.${role}`)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{u.createdAt ? formatDate(u.createdAt, locale) : "—"}</td>
                    <td>
                      {u.lastCheckIn ? formatDay(u.lastCheckIn, locale) : "—"}{" "}
                      <span className="muted small">({u.checkIns})</span>
                    </td>
                    <td>
                      {!isMe && (
                        <button type="button" className="btn btn--danger btn--small" onClick={() => remove(u)}>
                          {t("common.delete")}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
