import { createContext, useContext } from "react";

export const ToastContext = createContext(null);

/** toast(message) / toast.error(message) */
export const useToast = () => useContext(ToastContext);
