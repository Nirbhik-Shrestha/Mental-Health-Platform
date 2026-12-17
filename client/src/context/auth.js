import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

/** { user, status, streak, login, logout, updateUser, refreshStreak, savePreferences } */
export const useAuth = () => useContext(AuthContext);

/** Where a user lands after logging in. */
export const homePathFor = (user) => (user?.role === "admin" ? "/admin" : "/");

export const isWriter = (user) => user?.role === "admin" || user?.role === "counselor";
