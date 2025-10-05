import React, { useMemo, useRef, useState, useEffect, forwardRef } from "react";
import { motion, useAnimate, LayoutGroup, useInView } from "framer-motion";

/**
 * AppleGlassStepper_Final
 * - Intro: ring falls from outside (y:-80, rotateX:-28, perspective) and click-fits on first circle.
 * - Travel: scale up AS it leaves, travel overscaled, click-fit ON arrival.
 * - Outro: ring removed, then rings on ALL circles scale up & fade out; auto-restart if still hovered/in-view.
 * - Mobile: uses in-view (coarse pointer) instead of hover.
 * - Ring visuals: lighter green, glow-textured look.
 */

const CIRCLE = 56;
const BORDER = 1;
const WRAP   = CIRCLE + BORDER * 2; // 58 (for reference)
const ICON   = 26;
const LOADER = 30;

const FRAME_THICK = 2;
const FIRST_OVERSCALE = 1.20; // click-fit intermediate on first mount
const MOVE_OVERSCALE  = 1.08; // travel overscale
const POP_SCALE       = 1.36; // intro pop start scale

const FALL_Y_START    = -80;  // intro starting y (off card, above)
const FALL_TILT_DEG   = -28;  // intro tilt towards screen (falling in)

const POP_IN_MS       = 560;  // intro fall+fit duration
const LAYOUT_HOP_MS   = 380;  // travel between circles
const LOAD_MS         = 1100; // per-step loading window
const GLOW_MS         = 240;  // warm glow window
const BURST_MS        = 900;  // outro rings scale+fade duration
const BURST_SCALE     = 1.55; // outro max scale for rings
const RESTART_DELAY_MS= 1000; // wait after outro before possible auto-restart

const PROGRESS_SLOW_FACTOR = 1.2;
const SHOW_PROGRESS_LINE = false;

const EASE_MOVE   = [0.2, 0.8, 0.2, 1];
const EASE_CLICK1 = [0.22, 0.8, 0.3, 1];
const EASE_CLICK2 = [0.17, 0.84, 0.44, 1];

/* ---------------- Softer, Apple‑ish icons ---------------- */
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
  const [statuses, setStatuses]   = useState(Array(STEPS.length).fill("idle")); // idle | loading | glow | done
  const [activeIndex, setActiveIndex] = useState(-1);                           // which circle currently holds the green frame
  const [firstRing, setFirstRing] = useState(true);                              // intro only once per run
  const [burst, setBurst]         = useState(false);                             // outro rings on all circles
  const ringRef = useRef(null);                                                 // for departure/arrival scaling

  const [scope, animate] = useAnimate(); // use as ref={scope}
  const inView = useInView(scope, { amount: 0.6, margin: "0px", once: false });

  // Refs
  const trackRef     = useRef(null);
  const stepRefs     = useRef([]);
  const progTrack    = useRef(null);
  const progFill     = useRef(null);

  const runningRef   = useRef(false);
  const timersRef    = useRef([]);
  const hoveringRef  = useRef(false);
  const inViewRef    = useRef(false);
  const coarseRef    = useRef(false);

  useEffect(() => { inViewRef.current = inView; }, [inView]);

  // Detect coarse pointer (mobile/tablet)
  useEffect(() => {
    if (typeof window !== "undefined" && "matchMedia" in window) {
      coarseRef.current = window.matchMedia("(pointer: coarse)").matches;
    }
  }, []);

  // Auto-start / stop on mobile via inView
  useEffect(() => {
    if (!coarseRef.current) return;       // desktop uses hover
    if (inView && !runningRef.current) {
      run();                               // play when in view
    } else if (!inView) {
      reset();                             // stop/reset when out of view
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  // Theme
  const t = useMemo(() => ({
    cardBg: "bg-[radial-gradient(900px_600px_at_15%_-20%,#0b1220_0%,#0a0f1a_55%,#090f19_100%)]",
    text:   "text-zinc-100",
    sub:    "text-zinc-400",
  }), []);

  const setStepStatus = (i, v) =>
    setStatuses(prev => prev.map((s, idx) => (idx === i ? v : s)));

  const addTimer = (id) => (timersRef.current.push(id), id);

  // center + measured size (for progress geometry only)
  const centerFor = (i) => {
    const tr = trackRef.current.getBoundingClientRect();
    const sr = stepRefs.current[i].getBoundingClientRect();
    const size = snap(sr.width);
    const cx = snap(sr.left - tr.left + size / 2);
    const cy = snap(sr.top  - tr.top  + size / 2);
    return { cx, cy, size };
  };

  // progress baseline geometry
  function initProgressGeometry() {
    if (!SHOW_PROGRESS_LINE) return;
    const { cx: leftCx }  = centerFor(0);
    const { cx: rightCx } = centerFor(STEPS.length - 1);
    const width = snap(rightCx - leftCx);
    const y     = snap(centerFor(0).cy);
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

  // Reset only the progress visuals
  function resetProgressVisuals() {
    if (progFill.current) {
      progFill.current.style.transform = "scaleX(0)";
      progFill.current.style.opacity = 0;
    }
    if (progTrack.current) {
      progTrack.current.style.opacity = 0.6;
    }
  }

  async function run() {
    if (runningRef.current) return;
    runningRef.current = true;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setBurst(false);
    setStatuses(Array(STEPS.length).fill("idle"));

    initProgressGeometry();

    // Intro: ring falls from outside (above & tilted), then click-fits on first circle
    setFirstRing(true);
    setActiveIndex(0);
    addTimer(setTimeout(() => setFirstRing(false), 0));
    await new Promise((r) => addTimer(setTimeout(r, POP_IN_MS))); // let the fall+fit finish

    // Steps
    for (let i = 0; i < STEPS.length; i++) {
      if (!runningRef.current) break;

      const nextRatio = i === 0 ? 0 : i / (STEPS.length - 1);
      await fillTo(nextRatio, 120);

      // 1) loading
      setStepStatus(i, "loading");
      await fillTo((i + 0.85) / (STEPS.length - 1), LOAD_MS);
      await new Promise(r => addTimer(setTimeout(r, LOAD_MS * 0.05)));

      // 2) glow + white check
      setStepStatus(i, "glow");
      await fillTo((i + 1) / (STEPS.length - 1), GLOW_MS);
      await new Promise(r => addTimer(setTimeout(r, GLOW_MS)));

      // 3) done (dark check)
      setStepStatus(i, "done");

      // Travel: scale up AS IT LEAVES, travel overscaled, click-fit ON ARRIVAL
      if (i < STEPS.length - 1) {
        if (ringRef.current) {
          // depart overscaled (fire-and-forget)
          animate(
            ringRef.current,
            { scale: MOVE_OVERSCALE, filter: "brightness(1.06)" },
            { duration: 0.12, ease: EASE_CLICK1 }
          );
        }

        // start traveling immediately so the overscale happens during motion
        setActiveIndex(i + 1);

        // on arrival: click-fit down
        await new Promise(r => addTimer(setTimeout(r, LAYOUT_HOP_MS)));
        if (!runningRef.current) break;

        if (ringRef.current) {
          await animate(
            ringRef.current,
            { scale: 1.0, filter: "brightness(1.0)" },
            { duration: 0.14, ease: EASE_CLICK2 }
          );
        }
      }
    }

    // Remove the single ring before the outro burst
    setActiveIndex(-1);
    await new Promise(r => addTimer(setTimeout(r, 120)));

    // Outro burst: rings on all circles, scale up & fade out (overlap)
    if (runningRef.current) {
      setBurst(true);
      await new Promise(r => addTimer(setTimeout(r, BURST_MS)));
      setBurst(false);
    }

    // Return to pristine: reset visuals
    resetProgressVisuals();
    setStatuses(Array(STEPS.length).fill("idle"));

    // Auto-restart if still hovered (desktop) or still in-view on coarse (mobile)
    await new Promise(r => addTimer(setTimeout(r, RESTART_DELAY_MS)));
    const shouldLoop =
      (hoveringRef.current && !coarseRef.current) ||
      (coarseRef.current && inViewRef.current);

    runningRef.current = false;
    if (shouldLoop) run();
  }

  function reset() {
    runningRef.current = false;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setStatuses(Array(STEPS.length).fill("idle"));
    setActiveIndex(-1);
    setFirstRing(true);
    setBurst(false);
    resetProgressVisuals();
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
      onMouseEnter={() => {
        if (coarseRef.current) return; // mobile uses in-view
        hoveringRef.current = true;
        run();
      }}
      onMouseLeave={() => {
        if (coarseRef.current) return;
        hoveringRef.current = false;
        reset();
      }}
      aria-label="Onboarding Pipeline Live"
    >
      {/* TOP HALF: animation zone */}
      <div className="relative px-6 pt-6 pb-4 border-b border-white/10">
        <div className="mx-auto w-full max-w-[640px]">
          <LayoutGroup id="onboard-steps">
            <div
              ref={trackRef}
              className="relative grid grid-cols-5 items-center gap-6"
              style={{ perspective: "900px", transformStyle: "preserve-3d" }} // 3D context for intro fall
            >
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
                  burstActive={burst}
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
  { status, children, showRing, ringRef, firstMount, burstActive },
  ref
) {
  return (
    <div
      ref={ref}
      className="relative z-10 box-border mx-auto grid place-items-center w-[58px] h-[58px] border border-white/12 rounded-full"
      style={{ willChange: "transform, filter, opacity" }}
    >
      {/* Shared green ring (layoutId) — fits exactly via inset-0 */}
      {showRing && (
        <motion.div
          ref={ringRef}
          layoutId="green-ring"
          className="absolute inset-0 pointer-events-none rounded-full"
          initial={firstMount ? { y: FALL_Y_START, scale: POP_SCALE, opacity: 0, rotateX: FALL_TILT_DEG, transformPerspective: 900, filter: "blur(0.6px) brightness(1.04)" } : false}
          animate={
            firstMount
              ? {
                  // fall & click-fit on the first target
                  y: 0,
                  rotateX: [FALL_TILT_DEG, -10, 0],
                  scale: [POP_SCALE, FIRST_OVERSCALE, 1],
                  opacity: [0, 1, 1],
                  transformPerspective: 900,
                  filter: ["blur(0.6px) brightness(1.04)", "blur(0.2px) brightness(0.98)", "blur(0px) brightness(1.0)"],
                }
              : { y: 0, scale: 1, opacity: 1, rotateX: 0, transformPerspective: 900, filter: "blur(0px) brightness(1)" }
          }
          transition={{
            // travel between circles (layoutId)
            layout: { duration: LAYOUT_HOP_MS / 1000, ease: EASE_MOVE },
            // first fall only
            y: firstMount ? { duration: POP_IN_MS / 1000, ease: EASE_CLICK1 } : undefined,
            rotateX: firstMount ? { duration: POP_IN_MS / 1000, times: [0, 0.7, 1], ease: EASE_CLICK1 } : undefined,
            scale: firstMount ? { duration: POP_IN_MS / 1000, times: [0, 0.58, 1], ease: EASE_CLICK1 } : undefined,
            opacity: firstMount ? { duration: POP_IN_MS / 1000, times: [0, 0.2, 1] } : undefined,
            filter: firstMount ? { duration: POP_IN_MS / 1000, times: [0, 0.6, 1] } : undefined,
          }}
          style={{
            /* Lighter, glow‑textured ring */
            "--thick": `${FRAME_THICK}px`,
            background: [
              // subtle inner glow
              "radial-gradient(120% 120% at 30% 30%, rgba(74,222,128,0.26), rgba(74,222,128,0) 60%)",
              // conic highlight sweep
              "conic-gradient(from 210deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.12) 140deg, rgba(255,255,255,0) 240deg, rgba(255,255,255,0) 360deg)",
              // lighter emerald base
              "linear-gradient(180deg, #22c55e 0%, #16a34a 100%)",
            ].join(", "),
            WebkitMask:
              "radial-gradient(closest-side, transparent calc(100% - var(--thick)), #000 calc(100% - var(--thick)))",
            mask:
              "radial-gradient(closest-side, transparent calc(100% - var(--thick)), #000 calc(100% - var(--thick)))",
            boxShadow:
              "0 0 0 1px rgba(34,197,94,.9), 0 0 26px rgba(34,197,94,.42), 0 0 46px rgba(16,185,129,.34)",
            transformOrigin: "50% 50%",
            zIndex: 40,
            willChange: "transform, filter, opacity, box-shadow",
          }}
        />
      )}

      {/* Outro burst ring — appears on ALL circles, scales up + fades out */}
      {burstActive && (
        <motion.div
          className="absolute inset-0 pointer-events-none rounded-full"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: [0, 1, 0], scale: [0.96, 1.08, BURST_SCALE] }}
          transition={{ duration: BURST_MS / 1000, times: [0, 0.18, 1], ease: EASE_CLICK2 }}
          style={{
            "--thick": `${FRAME_THICK}px`,
            background: [
              "radial-gradient(120% 120% at 30% 30%, rgba(74,222,128,0.26), rgba(74,222,128,0) 60%)",
              "conic-gradient(from 210deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.12) 140deg, rgba(255,255,255,0) 240deg, rgba(255,255,255,0) 360deg)",
              "linear-gradient(180deg, #22c55e 0%, #16a34a 100%)",
            ].join(", "),
            WebkitMask:
              "radial-gradient(closest-side, transparent calc(100% - var(--thick)), #000 calc(100% - var(--thick)))",
            mask:
              "radial-gradient(closest-side, transparent calc(100% - var(--thick)), #000 calc(100% - var(--thick)))",
            boxShadow:
              "0 0 0 1px rgba(34,197,94,.9), 0 0 26px rgba(34,197,94,.42), 0 0 46px rgba(16,185,129,.34)",
            transformOrigin: "50% 50%",
            zIndex: 32,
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
        {/* Internal warm glow */}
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

        {/* Idle icon */}
        <motion.div
          initial={false}
          animate={{ opacity: status === "idle" ? 1 : 0, scale: status === "idle" ? 1 : 0.92 }}
          transition={{ duration: 0.15 }}
          className="grid place-items-center text-zinc-200"
        >
          {React.cloneElement(children, { className: "block", size: ICON })}
        </motion.div>

        {/* Spinner */}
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

        {/* White check ABOVE glow */}
        <motion.div
          initial={false}
          animate={{ opacity: status === "glow" ? 1 : 0, scale: status === "glow" ? 1 : 0.98 }}
          transition={{ duration: 0.10 }}
          className="absolute inset-0 grid place-items-center z-20"
        >
          <CheckIcon color="#ffffff" size={ICON} />
        </motion.div>

        {/* Final: dark grey check */}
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
