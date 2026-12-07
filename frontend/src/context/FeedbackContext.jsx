import { createContext, useContext } from "react";

// Toasts e diálogos de confirmação (ver FeedbackProvider).
export const FeedbackContext = createContext(null);

function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error("Hooks de feedback devem ser usados dentro de <FeedbackProvider>.");
  return ctx;
}

// toast.success("...") / toast.error("...")
export const useToast = () => useFeedback().toast;

// const ok = await confirm({ title, message, confirmLabel, tone: "danger" })
export const useConfirm = () => useFeedback().confirm;
