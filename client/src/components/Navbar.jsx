import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import { useAuth, isWriter } from "../context/auth.js";
import { useI18n } from "../i18n/context.js";
import { initials } from "../lib/format.js";
import NotificationBell from "./NotificationBell.jsx";
import "./Navbar.css";

const MEMBER_LINKS = [
  ["/", "nav.home"],
  ["/insights", "nav.insights"],
  ["/journal", "nav.journal"],
  ["/programs", "nav.programs"],
  ["/forum", "nav.forum"],
  ["/breathe", "nav.breathe"],
  ["/directory", "nav.directory"],
  ["/blogs", "nav.blogs"],
  ["/resources", "nav.resources"],
];

const GUEST_LINKS = [
  ["/breathe", "nav.breathe"],
  ["/directory", "nav.directory"],
  ["/blogs", "nav.blogs"],
  ["/resources", "nav.resources"],
  ["/faq", "nav.faq"],
];

function LanguageToggle() {
  const { language, t } = useI18n();
  const { savePreferences } = useAuth();
  const next = language === "en" ? "ne" : "en";
  return (
    <button
      type="button"
      className="btn btn--ghost btn--small"
      lang={next}
      onClick={() => savePreferences({ language: next }).catch(() => {})}
      aria-label={t("nav.switchLanguage")}
    >
      {next === "ne" ? "नेपाली" : "English"}
    </button>
  );
}

function UserMenu() {
  const { user, streak, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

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

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="user-menu" ref={ref}>
      {streak > 0 && (
        <span className="badge badge--accent" title={t("nav.streakTitle")}>
          🔥 {t("nav.streak", { count: streak })}
        </span>
      )}
      <button
        type="button"
        className="user-menu-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="avatar" aria-hidden="true">
          {initials(user.username)}
        </span>
        <span className="sr-only">{t("nav.account")}</span>
      </button>
      {open && (
        <div className="user-menu-panel" role="menu" onClick={() => setOpen(false)}>
          <p className="user-menu-name">@{user.username}</p>
          <Link role="menuitem" to="/profile">
            {t("nav.profile")}
          </Link>
          <Link role="menuitem" to="/safety-plan">
            {t("nav.safetyPlan")}
          </Link>
          <Link role="menuitem" to="/self-check">
            {t("nav.selfCheck")}
          </Link>
          <Link role="menuitem" to="/sessions">
            {t("nav.sessions")}
          </Link>
          <Link role="menuitem" to="/faq">
            {t("nav.faq")}
          </Link>
          {isWriter(user) && (
            <Link role="menuitem" to="/manage/blogs">
              {t("nav.manageBlogs")}
            </Link>
          )}
          {user.role === "admin" && (
            <Link role="menuitem" to="/admin">
              {t("nav.admin")}
            </Link>
          )}
          <button type="button" role="menuitem" onClick={handleLogout}>
            {t("nav.logout")}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile menu after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const links = user ? MEMBER_LINKS : GUEST_LINKS;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span aria-hidden="true">🌿</span> {t("app.name")}
        </Link>

        <button
          type="button"
          className="nav-toggle icon-btn"
          aria-expanded={open}
          aria-controls="nav-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <FiX size={22} /> : <FiMenu size={22} />}
          <span className="sr-only">{t("nav.menu")}</span>
        </button>

        <nav id="nav-menu" className={`nav-menu ${open ? "is-open" : ""}`} aria-label={t("nav.main")}>
          <ul className="nav-links">
            {links.map(([to, key]) => (
              <li key={to}>
                <NavLink to={to} end={to === "/"}>
                  {t(key)}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="nav-actions">
            <LanguageToggle />
            <Link to="/crisis" className="btn btn--danger btn--small">
              {t("nav.crisis")}
            </Link>
            {user ? (
              <>
                <NotificationBell />
                <UserMenu />
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--secondary btn--small">
                  {t("nav.login")}
                </Link>
                <Link to="/register" className="btn btn--small">
                  {t("nav.register")}
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
