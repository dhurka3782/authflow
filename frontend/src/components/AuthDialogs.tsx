import { ReactNode, useEffect, useRef } from "react";
import { Icon } from "./Icon";

// A modal that can't be dismissed by Escape or clicking outside.
function Modal({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => e.preventDefault()}
      className={`border-0 p-0 backdrop:bg-black/[0.54] ${className}`}
    >
      {children}
    </dialog>
  );
}

export function LoadingDialog() {
  return (
    <Modal label="Loading" className="h-[120px] w-[180px] rounded-2xl bg-black/75">
      <div className="grid h-full place-items-center outline-none" tabIndex={-1}>
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-white border-l-transparent" />
      </div>
    </Modal>
  );
}

// Flutter's Curves.elasticOut, sampled into keyframes.
const elasticOut = Array.from({ length: 31 }, (_, i) => {
  const t = i / 30;
  const scale = i === 0 ? 0 : 2 ** (-10 * t) * Math.sin(((t - 0.1) * 2 * Math.PI) / 0.4) + 1;
  return { transform: `scale(${scale})` };
});

export function SuccessDialog(props: { title: string; subtitle: string; onContinue: () => void }) {
  const badge = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    badge.current?.animate(elasticOut, { duration: 900 });
  }, []);

  return (
    <Modal label={props.title} className="w-[calc(100%-80px)] max-w-[400px] rounded-[20px] bg-[#fdf7ff]">
      <div className="px-6 pb-4 pt-7 text-center">
        <div ref={badge} className="mx-auto grid h-[120px] w-[120px] place-items-center rounded-full bg-brand-600/10">
          <div className="grid h-[88px] w-[88px] place-items-center rounded-full bg-[#22c55e] text-white">
            <Icon name="check" className="text-[44px]" />
          </div>
        </div>
        <h2 className="mt-5 text-[22px] font-extrabold text-[#111827]">{props.title}</h2>
        <p className="mt-1.5 text-sm text-[#616161]">{props.subtitle}</p>
        <button
          type="button"
          onClick={props.onContinue}
          className="mt-5 h-12 w-full rounded-xl bg-brand-600 text-sm font-semibold text-white hover:bg-brand-500"
        >
          Continue
        </button>
      </div>
    </Modal>
  );
}
