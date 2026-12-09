import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import { useAuth } from "../context/auth.js";
import { useT } from "../i18n/context.js";
import { useToast } from "../context/toast.js";
import api, { errorMessage } from "../api/client.js";
import "./Layout.css";

function VerifyEmailBanner() {
  const { user } = useAuth();
  const t = useT();
  const toast = useToast();
  const [sending, setSending] = useState(false);
  const [hidden, setHidden] = useState(false);

  if (!user || user.emailVerified || hidden) return null;

  const resend = async () => {
    setSending(true);
    try {
      await api.post("/auth/resend-verification");
      toast(t("verify.sent", { email: user.email }));
      setHidden(true);
    } catch (error) {
      toast.error(errorMessage(error, t("errors.generic")));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="verify-banner" role="status">
      <span>{t("verify.banner")}</span>
      <button type="button" className="btn btn--secondary btn--small" onClick={resend} disabled={sending}>
        {t("verify.resend")}
      </button>
    </div>
  );
}

export default function Layout() {
  const t = useT();
  return (
    <>
      <a href="#main" className="skip-link">
        {t("nav.skip")}
      </a>
      <Navbar />
      <VerifyEmailBanner />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Link to="/crisis" className="crisis-fab">
        {t("nav.needHelp")}
      </Link>
      <footer className="site-footer">
        <p>{t("footer.disclaimer")}</p>
        <p>
          <Link to="/crisis">{t("nav.crisis")}</Link> · <Link to="/faq">{t("nav.faq")}</Link> · © {new Date().getFullYear()}{" "}
          {t("app.name")}
        </p>
      </footer>
    </>
  );
}
