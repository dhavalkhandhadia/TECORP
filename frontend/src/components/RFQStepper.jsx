import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useAnimate, stagger } from "framer-motion";

/**
 * RFQStepper
 * Dark, glassmorphic 5-step RFQ flow with orchestration:
 * 1) Green frame slides in, "fits" onto step with micro-haptic
 * 2) Step shows quantized loader, then golden check (glow), then settles to plain check
 * 3) Frame moves to next step; repeats for all 5 steps
 *
 * Steps:
 * - Documents
 * - Submit
 * - Approval
 * - Sourcing & Evaluation
 * - Delivery
 *
 * Usage:
 * <RFQStepper />
 */

const STEPS = [
  { key: "documents", label: "Documents", icon: DocumentsIcon },
  { key: "submit", label: "Submit", icon: SubmitIcon },
  { key: "approval", label: "Approval", icon: ApprovalIcon },
  { key: "sourcing", label: "Sourcing & Eval", icon: SourcingIcon },
  { key: "delivery", label: "Delivery", icon: DeliveryIcon },
];

export default function RFQStepper() {
  const [statuses, setStatuses] = useState(Array(STEPS.length).fill("idle"));
  const [active, setActive] = useState(0);
  const trackRef = useRef(null);
  const stepRefs = useRef([]);
  const frameRef = useRef(null);
  const [scope, animate] = useAnimate();

  // theme tokens for dark + glass look
  const t = useMemo(
    () => ({
      cardBg: "bg-[radial-gradient(1200px_600px_at_20%_-20%,#0b1220_0%,#0a0f1a_50%,#0a0f1a_100%)]",
      glass: "backdrop-blur-xl bg-white/5",
      ringGlass: "ring-1 ring-white/10",
      text: "text-zinc-200",
      sub: "text-zinc-400",
      glow: "from-amber-400 to-red-500",
      green: "#22c55e",
      greenEdge: "shadow-[0_0_0_1px_rgba(34,197,94,.7),0_0_24px_rgba(34,197,94,.25)]",
    }),
    []
  );

  // helper: update status immutably
  const setStepStatus = (i, v) =>
    setStatuses((prev) => prev.map((s, idx) => (idx === i ? v : s)));

  // compute frame movement to target step
  const getFrameTarget = (i) => {
    const target = stepRefs.current[i];
    const track = trackRef.current;
    if (!target || !track) return { x: 0, y: 0, w: 88, h: 88 };
    const tr = track.getBoundingClientRect();
    const sr = target.getBoundingClientRect();
    return {
      x: sr.left - tr.left,
      y: sr.top - tr.top,
      w: sr.width,
      h: sr.height,
    };
  };

  // orchestration
  useEffect(() => {
    let cancelled = false;

    async function run() {
      // initial frame off-screen left
      const first = getFrameTarget(0);
      await animate(
        frameRef.current,
        { x: -first.w * 1.2, y: first.y, width: first.w, height: first.h, opacity: 1 },
        { duration: 0 }
      );

      for (let i = 0; i < STEPS.length; i++) {
        if (cancelled) return;

        // slide to step i
        const { x, y, w, h } = getFrameTarget(i);
        await animate(
          frameRef.current,
          { x, y, width: w, height: h },
          { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }
        );

        // "fit" haptic: tiny drop + spring settle
        await animate(
          frameRef.current,
          { y: y + 6, scale: 1.02 },
          { duration: 0.12, ease: "easeOut" }
        );
        await animate(
          frameRef.current,
          { y, scale: 1 },
          { duration: 0.22, ease: [0.17, 0.84, 0.44, 1.0] }
        );

        setActive(i);
        setStepStatus(i, "loading");

        // spin loader ~1.0–1.2s
        await animate(`#loader-${i}`, { rotate: 360 }, { duration: 1.0, ease: "linear" });
        if (cancelled) return;

        // morph to golden check (glow appears, icon crossfades)
        setStepStatus(i, "glow");
        await animate(`#glow-${i}`, { opacity: 1, scale: 1 }, { duration: 0.25, ease: "easeOut" });
        await animate(`#icon-${i}`, { opacity: 1, scale: 1 }, { duration: 0.18, ease: "easeOut" });

        // hold glow then fade to plain check
        await new Promise((r) => setTimeout(r, 300));
        setStepStatus(i, "done");
        await animate(`#glow-${i}`, { opacity: 0, scale: 1.06 }, { duration: 0.35, ease: "easeInOut" });
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, []); // run once

  return (
    <div
      ref={scope}
      className={[
        "w-full max-w-3xl rounded-3xl p-6",
        t.cardBg,
        t.ringGlass,
        "shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_10px_40px_rgba(0,0,0,.45)]",
      ].join(" ")}
    >
      {/* Title */}
      <div className="mb-5">
        <h3 className={`text-xl font-semibold ${t.text}`}>RFQ Workflow</h3>
        <p className={`text-sm ${t.sub}`}>Glassmorphic, step-by-step orchestration</p>
      </div>

      {/* Steps Track */}
      <div ref={trackRef} className="relative grid grid-cols-5 gap-4">
        {/* green moving frame */}
        <motion.div
          ref={frameRef}
          initial={{ opacity: 0 }}
          className={`pointer-events-none absolute rounded-full ring-2`}
          style={{
            borderRadius: 9999,
            boxShadow:
              "0 0 0 1px rgba(34,197,94,.7), 0 0 24px rgba(34,197,94,.25), inset 0 0 0 1px rgba(34,197,94,.35)",
            borderColor: t.green,
            backdropFilter: "blur(2px)",
          }}
        />
        {STEPS.map((s, i) => (
          <StepCircle
            key={s.key}
            ref={(el) => (stepRefs.current[i] = el)}
            index={i}
            label={s.label}
            status={statuses[i]}
            active={active === i}
          >
            <s.icon />
          </StepCircle>
        ))}
      </div>
    </div>
  );
}

/* ---------- Step Circle ---------- */

const StepCircle = ReactForward((props, ref) => {
  const { index, label, status, active, children } = props;
  return (
    <div className="flex flex-col items-center gap-2" ref={ref}>
      <div className="relative">
        {/* circle glass */}
        <div
          className={[
            "h-20 w-20 rounded-full",
            "backdrop-blur-xl bg-white/6 ring-1 ring-white/12",
            "shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_10px_30px_rgba(0,0,0,.35)]",
            "flex items-center justify-center",
          ].join(" ")}
        >
          {/* base icon (idle) */}
          <motion.div
            initial={false}
            animate={{ opacity: status === "idle" ? 1 : 0, scale: status === "idle" ? 1 : 0.9 }}
            transition={{ duration: 0.15 }}
            className="text-zinc-300"
          >
            {children}
          </motion.div>

          {/* loader (quantized 12-spoke) */}
          <motion.div
            id={`loader-${index}`}
            initial={{ opacity: 0, rotate: 0, scale: 0.9 }}
            animate={{
              opacity: status === "loading" ? 1 : 0,
              scale: status === "loading" ? 1 : 0.9,
            }}
            transition={{ duration: 0.15 }}
            className="h-10 w-10"
          >
            <QuantizedLoader />
          </motion.div>

          {/* golden check (with glow) */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              id={`glow-${index}`}
              initial={{ opacity: 0, scale: 0.95 }}
              className="absolute h-14 w-14 rounded-full bg-gradient-to-br from-amber-400 to-red-500 blur-md"
            />
            <motion.div
              id={`icon-${index}`}
              initial={{ opacity: 0, scale: 0.9 }}
              className="relative z-10"
            >
              <CheckIcon className="h-8 w-8 text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,.5)]" />
            </motion.div>
          </div>

          {/* plain check (settled) */}
          <motion.div
            initial={false}
            animate={{ opacity: status === "done" ? 1 : 0, scale: status === "done" ? 1 : 0.9 }}
            transition={{ duration: 0.18 }}
          >
            <CheckIcon className="h-7 w-7 text-emerald-400" />
          </motion.div>
        </div>
      </div>
      <div className="text-xs text-zinc-400">{label}</div>
    </div>
  );
});

// tiny helper to forward refs without importing forwardRef name clash
function ReactForward(render) {
  return (Object.assign((props, ref) => render({ ...props }, ref), { displayName: "Forwarded" }),
  // eslint-disable-next-line no-undef
  (props, ref) => render(props, ref));
}

/* ---------- Icons ---------- */

function DocumentsIcon({ className = "h-7 w-7" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M7 3h7l4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" className="opacity-80" />
      <path d="M14 3v5h5" className="opacity-80" />
      <path d="M8 13h8M8 17h5" />
    </svg>
  );
}
function SubmitIcon({ className = "h-7 w-7" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M4 12h16" />
      <path d="M14 6l6 6-6 6" />
    </svg>
  );
}
function ApprovalIcon({ className = "h-7 w-7" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12l2.5 2.5L16 9" />
    </svg>
  );
}
function SourcingIcon({ className = "h-7 w-7" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M10 3h4l2 4h-8l2-4z" />
      <path d="M4 11h16l-2 8H6l-2-8z" />
      <path d="M9 15h6" />
    </svg>
  );
}
function DeliveryIcon({ className = "h-7 w-7" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M3 7h11v10H3z" />
      <path d="M14 10h4l3 3v4h-7z" />
      <circle cx="7.5" cy="17" r="1.5" />
      <circle cx="18.5" cy="17" r="1.5" />
    </svg>
  );
}
function CheckIcon({ className = "h-6 w-6 text-emerald-400" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 12l4 4L19 6" />
    </svg>
  );
}

/* ---------- Quantized Loader (12 spokes) ---------- */
function QuantizedLoader() {
  // 12 rectangles arranged around a circle; rely on opacity gradient + rotation
  const spokes = Array.from({ length: 12 });
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden="true">
      {spokes.map((_, i) => (
        <rect
          key={i}
          x="19"
          y="3"
          width="2"
          height="8"
          rx="1"
          transform={`rotate(${i * 30} 20 20)`}
          fill="currentColor"
          opacity={0.15 + (i / 12) * 0.85}
          className="text-zinc-500"
        />
      ))}
    </svg>
  );
}
