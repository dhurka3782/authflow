import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "./ui/button";

// A modal that can't be dismissed by Escape or clicking outside.
export function SuccessDialog(props: { title: string; subtitle: string; onContinue: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={props.title}
      onCancel={(e) => e.preventDefault()}
      className="w-[calc(100%-48px)] max-w-[400px] rounded-2xl border border-border bg-card p-0 text-white backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="p-8 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 12 }}
          className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-r from-primary to-accent"
        >
          <Check className="h-10 w-10" strokeWidth={3} />
        </motion.div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight">{props.title}</h2>
        <p className="mt-2 text-sm text-muted">{props.subtitle}</p>
        <Button type="button" onClick={props.onContinue} className="mt-6 w-full">
          Continue
        </Button>
      </div>
    </dialog>
  );
}
