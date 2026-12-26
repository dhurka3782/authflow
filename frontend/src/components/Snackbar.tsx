import { useEffect, useState } from "react";
import { SNACKBAR_EVENT } from "./showSnackbar";

export function Snackbar() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    const onShow = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setMessage(null), 4000);
    };
    window.addEventListener(SNACKBAR_EVENT, onShow);
    return () => {
      window.removeEventListener(SNACKBAR_EVENT, onShow);
      window.clearTimeout(timer);
    };
  }, []);

  // The live region stays mounted so screen readers announce new messages.
  return (
    <div role="status" className="fixed inset-x-0 bottom-0 z-50">
      {message && <div className="bg-[#322f35] px-6 py-3.5 text-sm text-[#f5eff7]">{message}</div>}
    </div>
  );
}
