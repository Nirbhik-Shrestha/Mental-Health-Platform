import { useState } from "react";
import api, { errorMessage } from "../api/client.js";
import { useAuth } from "../context/auth.js";
import { useT } from "../i18n/context.js";
import { useToast } from "../context/toast.js";

/** "Ask my trusted contact to check on me" - shown only if the member has one. */
export default function AskContactButton({ className = "btn btn--secondary" }) {
  const { user } = useAuth();
  const t = useT();
  const toast = useToast();
  const [state, setState] = useState("idle");

  if (!user?.hasTrustedContact) return null;

  const ask = async () => {
    if (!window.confirm(t("trustedContact.confirmAsk"))) return;
    setState("sending");
    try {
      const { data } = await api.post("/trusted-contact/alert");
      setState("sent");
      toast(t("trustedContact.asked", { name: data.name }));
    } catch (error) {
      setState("idle");
      toast.error(errorMessage(error, t("errors.generic")));
    }
  };

  return (
    <button type="button" className={className} onClick={ask} disabled={state !== "idle"}>
      {state === "sent" ? t("trustedContact.askedShort") : t("trustedContact.ask")}
    </button>
  );
}
