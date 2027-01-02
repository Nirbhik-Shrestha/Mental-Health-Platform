import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Field from "../components/Field.jsx";
import { useAuth, homePathFor } from "../context/auth.js";
import { useT } from "../i18n/context.js";
import { errorMessage } from "../api/client.js";
import "./Login.css";

export default function Login() {
  const { user, login, completeTwoFactor } = useAuth();
  const t = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [challenge, setChallenge] = useState(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={location.state?.from ?? homePathFor(user)} replace />;

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const finish = (loggedIn) => navigate(location.state?.from ?? homePathFor(loggedIn), { replace: true });

  const submitPassword = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await login(form.username, form.password);
      if (result.twoFactorRequired) {
        setChallenge(result.challenge);
        setSubmitting(false);
      } else {
        finish(result.user);
      }
    } catch (err) {
      setError(errorMessage(err, t("errors.network")));
      setSubmitting(false);
    }
  };

  const submitCode = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      finish(await completeTwoFactor(challenge, code));
    } catch (err) {
      setError(errorMessage(err, t("errors.network")));
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>🌿 {t("auth.welcomeBack")}</h1>
        <p className="tagline">{t(challenge ? "auth.twoFactorTagline" : "auth.loginTagline")}</p>
        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}
        {challenge ? (
          <form className="form" onSubmit={submitCode} noValidate>
            <Field
              label={t("auth.twoFactorCode")}
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              autoFocus
              required
            />
            <button type="submit" className="btn btn--block" disabled={submitting || code.length !== 6}>
              {submitting ? t("auth.loggingIn") : t("auth.verify")}
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--block"
              onClick={() => {
                setChallenge(null);
                setCode("");
              }}
            >
              {t("common.cancel")}
            </button>
          </form>
        ) : (
          <form className="form" onSubmit={submitPassword} noValidate>
            <Field
              label={t("auth.usernameOrEmail")}
              name="username"
              autoComplete="username"
              value={form.username}
              onChange={update}
              required
            />
            <Field
              label={t("auth.password")}
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={update}
              required
            />
            <button type="submit" className="btn btn--block" disabled={submitting || !form.username || !form.password}>
              {submitting ? t("auth.loggingIn") : t("auth.login")}
            </button>
          </form>
        )}
        <div className="auth-footer">
          <p>
            <Link to="/forgot-password">{t("auth.forgotPassword")}</Link>
          </p>
          <p>
            {t("auth.noAccount")} <Link to="/register">{t("auth.registerNow")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
