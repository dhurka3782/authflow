import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "./ui/button";

export function SubmitButton({ busy, label }: { busy: boolean; label: string }) {
  return (
    <Button type="submit" className="!mt-6 h-12 w-full" disabled={busy} aria-label={label}>
      {busy ? (
        <Loader2 className="animate-spin" />
      ) : (
        <>
          {label}
          <ArrowRight className="ml-2 h-4 w-4" />
        </>
      )}
    </Button>
  );
}
