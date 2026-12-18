import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./auth.js";
import { useI18n } from "../i18n/context.js";
import api, { setHasSession, setSessionExpiredHandler } from "../api/client.js";

export default function AuthProvider({ children }) {
  const { language, setLanguage } = useI18n();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [streak, setStreak] = useState(null);

  useEffect(() => {
    setHasSession(Boolean(user));
  }, [user]);

  const clearSession = useCallback(() => {
    setUser(null);
    setStreak(null);
  }, []);

  const logout = useCallback(async () => {
    clearSession();
    try {
      await api.post("/auth/logout");
    } catch {
      // the cookie expires on its own
    }
  }, [clearSession]);

  const refreshStreak = useCallback(async () => {
    try {
      const { data } = await api.get("/streak");
      setStreak(data.streak);
    } catch {
      // the badge is optional
    }
  }, []);

  // The account's saved language wins over the browser's.
  const adoptUser = useCallback(
    (nextUser) => {
      setUser(nextUser);
      if (nextUser?.preferences?.language) setLanguage(nextUser.preferences.language);
    },
    [setLanguage]
  );

  useEffect(() => {
    setSessionExpiredHandler(clearSession);
  }, [clearSession]);

  // Restore the session from the cookie. Also clear storage keys used by earlier versions.
  useEffect(() => {
    try {
      for (const key of ["token", "user", "aashraya.token"]) localStorage.removeItem(key);
    } catch {
      // ignore
    }
    api
      .get("/auth/me")
      .then(({ data }) => {
        adoptUser(data.user);
        refreshStreak();
      })
      .catch(() => {})
      .finally(() => setStatus("ready"));
  }, [adoptUser, refreshStreak]);

  /** Password step. Resolves to { user } or { twoFactorRequired, challenge }. */
  const login = useCallback(
    async (username, password) => {
      const { data } = await api.post("/auth/login", { username, password });
      if (data.twoFactorRequired) return { twoFactorRequired: true, challenge: data.challenge };
      adoptUser(data.user);
      refreshStreak();
      return { user: data.user };
    },
    [adoptUser, refreshStreak]
  );

  const completeTwoFactor = useCallback(
    async (challenge, code) => {
      const { data } = await api.post("/auth/login/2fa", { challenge, code });
      adoptUser(data.user);
      refreshStreak();
      return data.user;
    },
    [adoptUser, refreshStreak]
  );

  /** Switch language; saved to the account when logged in. */
  const savePreferences = useCallback(
    async (preferences) => {
      if (preferences.language) setLanguage(preferences.language);
      if (!user) return;
      const { data } = await api.put("/me/preferences", preferences);
      setUser(data.user);
    },
    [user, setLanguage]
  );

  const value = useMemo(
    () => ({
      user,
      status,
      streak,
      language,
      login,
      completeTwoFactor,
      logout,
      updateUser: setUser,
      refreshStreak,
      savePreferences,
    }),
    [user, status, streak, language, login, completeTwoFactor, logout, refreshStreak, savePreferences]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
