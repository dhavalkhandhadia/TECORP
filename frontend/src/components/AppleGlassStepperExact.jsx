import React, { useMemo, useRef, useState, forwardRef } from "react";
import { motion, useAnimate, LayoutGroup } from "framer-motion";

/**
 * AppleGlassStepper_Final (layoutId version)
 * - Green frame is a shared element rendered inside the active circle (perfect fit).
 * - First circle: spawn from above (overscaled), then settle.
 * - Per step: idle icon -> spinning loader -> warm glow + white check -> dark check.
 * - Optional glass connector progress line (set SHOW_PROGRESS_LINE = true).
 * - Hover anywhere on the card to run; leaving resets to pristine initial state.
 */

const CIRCLE = 56;                 // inner disc (px)
const BORDER = 1;                  // wrapper ring (px)
const WRAP   = CIRCLE + BORDER*2;  // 58
const ICON   = 26;
const LOADER = 30;

const FRAME_THICK = 2;
const FIRST_OVERSCALE = 1.22;      // spawn overshoot only for step 1
const MOVE_OVERSCALE  = 1.08;      // arrive overshoot for subsequent steps
const LOAD_MS = 1100;
const GLOW_MS = 240;
const PROGRESS_SLOW_FACTOR = 1.2;  // ease the line down a bit so fills feel calmer
const SHOW_PROGRESS_LINE = false;

const EASE_MOVE   = [0.2, 0.8, 0.2, 1];
const EASE_CLICK1 = [0.22, 0.8, 0.3, 1];
const EASE_CLICK2 = [0.17, 0.84, 0.44, 1];

const LAYOUT_HOP_MS = 380;         // layoutId travel duration (keep in sync with ring transition)

/* ---------------- Softer, Apple‑ish icons (rounded joins/caps) ---------------- */
function DocumentsIcon({ size = ICON, color = "currentColor" }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
         stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="block">
      <path d="M7 3h7l4 4v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
      <path d="M14 3v5h5" />
      <path d="M8 12h8M8 16h6" />
    </svg>
  );
}
function SubmitIcon({ size = ICON, color = "currentColor" }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
         stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="block">
      <path d="M3 11.5l18-8-8 18-2.5-6.5L3 11.5z" />
    </svg>
  );
}
function ApprovalIcon({ size = ICON, color = "currentColor" }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
         stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="block">
      <path d="M12 3l7 3v6c0 5-3.5 7.5-7 9-3.5-1.5-7-4-7-9V6l7-3z" />
      <path d="M8.5 12.5l2.5 2.5 4-5" />
    </svg>
  );
}
function SourcingIcon({ size = ICON, color = "currentColor" }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
         stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="block">
      <circle cx="10" cy="10" r="6" />
      <path d="M14.5 14.5L21 21" />
      <path d="M7.5 12.5c1.5-2 3-3 5.5-3.5" />
    </svg>
  );
}
function DeliveryIcon({ size = ICON, color = "currentColor" }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
         stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="block">
      <path d="M3 7h11v7H3z" />
      <path d="M14 10h4l3 3v4h-7z" />
      <circle cx="7.5" cy="17" r="1.5" />
      <circle cx="18.5" cy="17" r="1.5" />
    </svg>
  );
}
function CheckIcon({ size = ICON, color = "currentColor" }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
         stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="block">
      <path d="M5 12l4 4L19 6" />
    </svg>
  );
}

const STEPS = [
  { key: "documents", label: "Documents", icon: DocumentsIcon },
  { key: "submit",    label: "Submit",    icon: SubmitIcon },
  { key: "approval",  label: "Approval",  icon: ApprovalIcon },
  { key: "sourcing",  label: "Sourcing & Eval", icon: SourcingIcon },
  { key: "delivery",  label: "Delivery",  icon: DeliveryIcon },
];

// snap to device pixel ratio to avoid 1px artifacts
const snap = (v) => {
  if (typeof window === "undefined") return Math.round(v);
  const dpr = window.devicePixelRatio || 1;
  return Math.round(v * dpr) / dpr;
};

export default function AppleGlassStepper_Final({ className = "" }) {
  const [statuses, setStatuses] = useState(Array(STEPS.length).fill("idle")); // idle | loading | glow | done
  const [activeIndex, setActiveIndex] = useState(-1); // which circle currently holds the green frame
  const [firstRing, setFirstRing] = useState(true);   // controls the initial “pop from sky” only once per run
  const ringRef = useRef(null);                       // for overshoot pulse on each hop

  const [scope, animate] = useAnimate();

  // Refs
  const trackRef  = useRef(null);
  const stepRefs  = useRef([]);
  const progTrack = useRef(null); // grey glass baseline
  const progFill  = useRef(null); // gradient fill overlay

  const runningRef = useRef(false);
  const timersRef  = useRef([]);

  // Theme
  const t = useMemo(() => ({
    cardBg: "bg-[radial-gradient(900px_600px_at_15%_-20%,#0b1220_0%,#0a0f1a_55%,#090f19_100%)]",
    text:   "text-zinc-100",
    sub:    "text-zinc-400",
  }), []);

  const setStepStatus = (i, v) =>
    setStatuses(prev => prev.map((s, idx) => (idx === i ? v : s)));

  const addTimer = (id) => (timersRef.current.push(id), id);

  // center + measured size (wrapper includes 1px border) — used for progress geometry only
  const centerFor = (i) => {
    const tr = trackRef.current.getBoundingClientRect();
    const sr = stepRefs.current[i].getBoundingClientRect();
    const size = snap(sr.width);
    const cx = snap(sr.left - tr.left + size / 2);
    const cy = snap(sr.top  - tr.top  + size / 2);
    return { cx, cy, size };
  };

  // set up glass progress geometry: baseline from center of first to center of last
  function initProgressGeometry() {
    if (!SHOW_PROGRESS_LINE) return;
    const { cx: leftCx }  = centerFor(0);
    const { cx: rightCx } = centerFor(STEPS.length - 1);
    const width = snap(rightCx - leftCx);
    const y     = snap(centerFor(0).cy); // same vertical line
    Object.assign(progTrack.current.style, {
      left:  `${leftCx}px`,
      width: `${width}px`,
      top:   `${y - 1.5}px`,
      opacity: 1,
    });
    Object.assign(progFill.current.style, {
      left:  `${leftCx}px`,
      width: `${width}px`,
      top:   `${y - 1.5}px`,
      opacity: 1,
      transformOrigin: "0 50%",
      transform: "scaleX(0)",
    });
  }

  // animate progress fill (0..1) over a duration
  async function fillTo(ratio, ms) {
    if (!SHOW_PROGRESS_LINE) {
      await new Promise((resolve) => addTimer(setTimeout(resolve, (ms * PROGRESS_SLOW_FACTOR))));
      return;
    }
    await animate(
      progFill.current,
      { scaleX: Math.max(0, Math.min(1, ratio)) },
      { duration: (ms * PROGRESS_SLOW_FACTOR) / 1000, ease: "linear" },
    );
  }

  async function run() {
    if (runningRef.current) return;
    runningRef.current = true;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    // Compute progress baseline geometry once at start
    initProgressGeometry();

    // Spawn ring IN the first circle via layoutId + drop-in
    setFirstRing(true);
    setActiveIndex(0);
    // allow the ring to mount, then clear the first-mount flag
    addTimer(setTimeout(() => setFirstRing(false), 0));
    // give the drop-in time to play before we start step work
    await new Promise((r) => addTimer(setTimeout(r, 420)));

    // Process steps
    for (let i = 0; i < STEPS.length; i++) {
      if (!runningRef.current) break;

      // progress target for this step's loading window (to next center)
      const nextRatio = i === 0 ? 0 : i / (STEPS.length - 1);
      await fillTo(nextRatio, 120); // quick snap to current center (crisp)

      // 1) loading
      setStepStatus(i, "loading");
      await fillTo((i + 0.85) / (STEPS.length - 1), LOAD_MS); // slow fill during loading
      await new Promise(r => addTimer(setTimeout(r, LOAD_MS * 0.05))); // tiny buffer

      // 2) glow + white check on top
      setStepStatus(i, "glow");
      await fillTo((i + 1) / (STEPS.length - 1), GLOW_MS);   // finish to the next center
      await new Promise(r => addTimer(setTimeout(r, GLOW_MS)));

      // 3) settle to dark check
      setStepStatus(i, "done");

      // Move the frame to the NEXT step (if any), then add a pulse overshoot on arrival
      if (i < STEPS.length - 1) {
        setActiveIndex(i + 1); // layoutId animates travel/resize between circles
        // wait roughly the layout transition time before pulsing
        await new Promise(r => addTimer(setTimeout(r, LAYOUT_HOP_MS)));
        if (!runningRef.current) break;
        if (ringRef.current) {
          await animate(
            ringRef.current,
            { scale: MOVE_OVERSCALE, filter: "brightness(1.05)" },
            { duration: 0.18, ease: EASE_MOVE }
          );
          await animate(
            ringRef.current,
            { scale: 1.0, filter: "brightness(1.0)" },
            { duration: 0.14, ease: EASE_CLICK2 }
          );
        }
      }
    }

    runningRef.current = false;
  }

  function reset() {
    runningRef.current = false;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setStatuses(Array(STEPS.length).fill("idle"));
    setActiveIndex(-1);
    setFirstRing(true);

    // reset progress
    if (progFill.current) {
      progFill.current.style.transform = "scaleX(0)";
      progFill.current.style.opacity = 0;
    }
    if (progTrack.current) {
      progTrack.current.style.opacity = 0.6;
    }
  }

  return (
    <article
      ref={scope}
      className={[
        "w-full max-w-[760px] rounded-[22px] overflow-hidden",
        "shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_20px_80px_rgba(0,0,0,.55)]",
        t.cardBg,
        className,
      ].join(" ")}
      onMouseEnter={run}
      onMouseLeave={reset}
      aria-label="Onboarding Pipeline Live"
    >
      {/* TOP HALF: animation zone */}
      <div className="relative px-6 pt-6 pb-4 border-b border-white/10">
        <div className="mx-auto w-full max-w-[640px]">
          <LayoutGroup id="onboard-steps">
            <div ref={trackRef} className="relative grid grid-cols-5 items-center gap-6">
              {SHOW_PROGRESS_LINE && (
                <>
                  {/* Glass baseline (progress track) */}
                  <div
                    ref={progTrack}
                    className="pointer-events-none absolute h-[3px] rounded-full bg-white/10 opacity-0"
                    style={{ left: 0, top: 0, width: 0, zIndex: 0 }}
                  />
                  {/* Gradient progress fill */}
                  <motion.div
                    ref={progFill}
                    className="pointer-events-none absolute h-[3px] rounded-full opacity-0"
                    style={{
                      left: 0,
                      top: 0,
                      width: 0,
                      background: "linear-gradient(90deg, #ef4444, #f97316, #f59e0b)",
                      transformOrigin: "0 50%",
                      transform: "scaleX(0)",
                      boxShadow: "0 0 12px rgba(249,115,22,.35)",
                      zIndex: 0,
                    }}
                  />
                </>
              )}

              {/* Circles */}
              {STEPS.map((s, i) => (
                <GlassStep
                  key={s.key}
                  ref={(el) => (stepRefs.current[i] = el)}
                  status={statuses[i]}
                  showRing={activeIndex === i}
                  ringRef={ringRef}
                  firstMount={firstRing && activeIndex === 0}
                >
                  <s.icon />
                </GlassStep>
              ))}
            </div>
          </LayoutGroup>
        </div>
      </div>

      {/* BOTTOM HALF: static content (still part of hover area) */}
      <div className="px-6 py-5 bg-white/[.045] backdrop-blur-lg">
        <h3 className={`text-xl font-semibold tracking-[-0.01em] ${t.text}`}>Onboarding Pipeline Live</h3>
        <p className={`mt-1 text-sm ${t.sub}`}>See how users progress in real time</p>
        <div className="mt-4 h-px bg-white/10" />
        <div className="mt-3 flex items-center gap-6 text-sm">
          <span className={t.text}><span className="opacity-90">74%</span> complete</span>
          <span className={t.text}><span className="opacity-90">120</span> active flows</span>
        </div>
      </div>
    </article>
  );
}

/* ---------------- Single Apple‑glass circle with internal glow + white check above ---------------- */
const GlassStep = forwardRef(function GlassStep(
  { status, children, showRing, ringRef, firstMount },
  ref
) {
  return (
    <div
      ref={ref}
      className="relative z-10 box-border mx-auto grid place-items-center w-[58px] h-[58px] border border-white/12 rounded-full"
      style={{ willChange: "transform, filter, opacity" }}
    >
      {/* Shared green ring (layoutId) — renders only in the active circle; fits exactly via inset-0 */}
      {showRing && (
        <motion.div
          ref={ringRef}
          layoutId="green-ring"
          className="absolute inset-0 pointer-events-none rounded-full"
          initial={firstMount ? { y: -36, scale: FIRST_OVERSCALE, opacity: 0 } : false}
          animate={{ y: 0, scale: 1, opacity: 1, filter: "brightness(1)" }}
          transition={{
            // This controls the automatic layout travel between circles
            layout: { duration: LAYOUT_HOP_MS / 1000, ease: EASE_MOVE },
            // This controls the first drop-in only
            duration: firstMount ? 0.42 : 0,
            ease: firstMount ? EASE_CLICK1 : undefined,
          }}
          style={{
            "--thick": `${FRAME_THICK}px`,
            background: "conic-gradient(from 0deg, #22c55e, #a3e635, #fbbf24, #22c55e)",
            WebkitMask:
              "radial-gradient(closest-side, transparent calc(100% - var(--thick)), #000 calc(100% - var(--thick)))",
            mask:
              "radial-gradient(closest-side, transparent calc(100% - var(--thick)), #000 calc(100% - var(--thick)))",
            boxShadow:
              "0 0 0 1px rgba(34,197,94,.6), 0 0 28px rgba(34,197,94,.45), 0 0 18px rgba(251,191,36,.28)",
            transformOrigin: "50% 50%",
            zIndex: 30,
          }}
        />
      )}

      <div
        className={[
          "relative box-border grid place-items-center w-[56px] h-[56px] rounded-full overflow-hidden",
          "bg-[linear-gradient(180deg,rgba(255,255,255,.12)_0%,rgba(255,255,255,.06)_60%,rgba(255,255,255,.04)_100%)]",
          "backdrop-blur-xl",
          "shadow-[inset_0_1px_0_rgba(255,255,255,.20),inset_0_-10px_20px_rgba(0,0,0,.22),0_10px_24px_rgba(0,0,0,.32)]",
        ].join(" ")}
      >
        {/* Internal warm glow (subtle, high contrast, lives in SAME circle) */}
        <motion.div
          initial={false}
          animate={{ opacity: status === "glow" ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 230deg, rgba(239,68,68,0.9), rgba(249,115,22,0.9), rgba(245,158,11,0.9), rgba(239,68,68,0.9)), radial-gradient(55% 55% at 50% 45%, rgba(255,255,255,.25), rgba(255,255,255,0) 60%)",
            backgroundBlendMode: "screen, normal",
          }}
        />

        {/* Idle icon (soft corners; centered) */}
        <motion.div
          initial={false}
          animate={{ opacity: status === "idle" ? 1 : 0, scale: status === "idle" ? 1 : 0.92 }}
          transition={{ duration: 0.15 }}
          className="grid place-items-center text-zinc-200"
        >
          {React.cloneElement(children, { className: "block", size: ICON })}
        </motion.div>

        {/* Spinning quantized loader */}
        <motion.svg
          viewBox="0 0 40 40"
          width={LOADER}
          height={LOADER}
          initial={false}
          animate={
            status === "loading"
              ? { opacity: 1, rotate: 360, scale: 0.98 }
              : { opacity: 0, rotate: 0,  scale: 0.94 }
          }
          transition={
            status === "loading"
              ? { opacity: { duration: 0.10 }, rotate: { repeat: Infinity, duration: 0.8, ease: "linear" } }
              : { opacity: { duration: 0.10 } }
          }
          className="absolute inset-0 m-auto block text-zinc-500"
          style={{ transformOrigin: "50% 50%" }}
          aria-hidden="true"
        >
          {Array.from({ length: 12 }).map((_, i) => (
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
            />
          ))}
        </motion.svg>

        {/* White check ABOVE glow while glowing */}
        <motion.div
          initial={false}
          animate={{ opacity: status === "glow" ? 1 : 0, scale: status === "glow" ? 1 : 0.98 }}
          transition={{ duration: 0.10 }}
          className="absolute inset-0 grid place-items-center z-20"
        >
          <CheckIcon color="#ffffff" size={ICON} />
        </motion.div>

        {/* Final: dark grey check only */}
        <motion.div
          initial={false}
          animate={{ opacity: status === "done" ? 1 : 0, scale: status === "done" ? 1 : 0.92 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 grid place-items-center z-10"
        >
          <CheckIcon color="#a1a1aa" size={ICON} />
        </motion.div>
      </div>
    </div>
  );
});
