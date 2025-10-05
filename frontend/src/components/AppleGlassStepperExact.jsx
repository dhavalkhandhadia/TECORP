import React, { useMemo, useRef, useState, useEffect, forwardRef } from "react";
import { motion, useAnimate, LayoutGroup, useInView } from "framer-motion";

/**
 * AppleGlassStepper_Final — Fixes & polish
 * - Fixes layoutId ring "left nudge" by removing fractional grid math (use intrinsic column sizes)
 * - Centers the 5-step track on mobile and makes it fit (responsive step & gap via CSS vars)
 * - Keeps your original structure (layoutId ring INSIDE each step)
 * - Smooth concentric intro (no fall), no depart/arrival scale (clean motion)
 * - Mobile: autoplay while in view; Desktop: hover to play
 */

const ICON   = 26;
const LOADER = 30;

const FRAME_THICK = 2;
const INTRO_START_SCALE = 1.9;   // intro starts big and settles to 1.0

// Durations (ms)
const POP_IN_MS        = 720;  // intro scale-in duration
const LAYOUT_HOP_MS    = 360;  // travel between circles
const LOAD_MS          = 1100; // per-step loading window
const GLOW_MS          = 240;  // warm glow window
const BURST_MS         = 900;  // outro rings scale+fade duration
const BURST_SCALE      = 1.55; // outro max scale for rings
const RESTART_DELAY_MS = 900;  // desktop hover loop delay
const RESTART_DELAY_MS_COARSE = 300; // tighter loop on mobile while in view

const PROGRESS_SLOW_FACTOR = 1.2;
const SHOW_PROGRESS_LINE = false;

const EASE_CLICK1 = [0.22, 0.8, 0.3, 1];

/* ---------------- Icons ---------------- */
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

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

export default function AppleGlassStepper_Final({ className = "" }) {
  const [statuses, setStatuses]   = useState(Array(STEPS.length).fill("idle")); // idle | loading | glow | done
  const [activeIndex, setActiveIndex] = useState(-1);                           // which circle currently holds the green frame
  const [firstRing, setFirstRing] = useState(true);                              // intro only once per run
  const [burst, setBurst]         = useState(false);                             // outro rings on all circles
  const [introKey, setIntroKey]   = useState(0);                                 // force remount of ring on run-start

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
    if (!coarseRef.current) return; // desktop uses hover
    if (inView && !runningRef.current) {
      run(); // play when in view
    } else if (!inView) {
      reset(); // stop/reset when out of view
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

  // progress baseline geometry (kept for completeness though hidden by default)
  function initProgressGeometry() {
    if (!SHOW_PROGRESS_LINE) return;
    const tr = trackRef.current.getBoundingClientRect();
    const left = stepRefs.current[0].getBoundingClientRect();
    const right = stepRefs.current[STEPS.length - 1].getBoundingClientRect();
    const width = Math.round((right.left + right.width / 2) - (left.left + left.width / 2));
    const y     = Math.round(left.top - tr.top + left.height / 2);
    Object.assign(progTrack.current.style, {
      left:  `${Math.round(left.left - tr.left + left.width / 2)}px`,
      width: `${width}px`,
      top:   `${y - 1.5}px`,
      opacity: 1,
    });
    Object.assign(progFill.current.style, {
      left:  `${Math.round(left.left - tr.left + left.width / 2)}px`,
      width: `${width}px`,
      top:   `${y - 1.5}px`,
      opacity: 1,
      transformOrigin: "0 50%",
      transform: "scaleX(0)",
    });
  }

  // animate progress fill (0..1) over a duration (or just wait when hidden)
  async function fillTo(ratio, ms) {
    if (!SHOW_PROGRESS_LINE) {
      await new Promise((resolve) => addTimer(window.setTimeout(resolve, (ms * PROGRESS_SLOW_FACTOR))));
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
      progFill.current.style.opacity = "0";
    }
    if (progTrack.current) {
      progTrack.current.style.opacity = "0.6";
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

    // Intro: force remount + two RAFs so Framer sees initial and animates cleanly
    setIntroKey((k) => k + 1);
    setFirstRing(true);
    setActiveIndex(0);
    await nextFrame();
    await wait(POP_IN_MS);
    setFirstRing(false);

    // Steps
    for (let i = 0; i < STEPS.length; i++) {
      if (!runningRef.current) break;

      const nextRatio = i === 0 ? 0 : i / (STEPS.length - 1);
      await fillTo(nextRatio, 120);

      // 1) loading
      setStepStatus(i, "loading");
      await fillTo((i + 0.85) / (STEPS.length - 1), LOAD_MS);
      await new Promise(r => addTimer(window.setTimeout(r, LOAD_MS * 0.05)));

      // 2) glow + white check
      setStepStatus(i, "glow");
      await fillTo((i + 1) / (STEPS.length - 1), GLOW_MS);
      await new Promise(r => addTimer(window.setTimeout(r, GLOW_MS)));

      // 3) done (dark check)
      setStepStatus(i, "done");

      // Travel: layout spring only (no depart/arrival scale)
      if (i < STEPS.length - 1) {
        setActiveIndex(i + 1);
        await new Promise(r => addTimer(window.setTimeout(r, LAYOUT_HOP_MS)));
      }
    }

    // Remove the single ring before the outro burst
    setActiveIndex(-1);
    await new Promise(r => addTimer(window.setTimeout(r, 120)));

    // Outro burst: rings on all circles, scale up & fade out (overlap)
    if (runningRef.current) {
      setBurst(true);
      await new Promise(r => addTimer(window.setTimeout(r, BURST_MS)));
      setBurst(false);
    }

    // Return to pristine: reset visuals
    resetProgressVisuals();
    setStatuses(Array(STEPS.length).fill("idle"));

    // Auto-restart if still hovered (desktop) or still in-view on coarse (mobile)
    await new Promise(r => addTimer(window.setTimeout(r, (coarseRef.current ? RESTART_DELAY_MS_COARSE : RESTART_DELAY_MS))));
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
        // Responsive container stays centered and full-width on mobile
        "w-full max-w-[760px] mx-auto rounded-[22px] overflow-hidden",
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
            {/*
              Grid fix:
              - Use intrinsic column width equal to the circle's wrap size to avoid fractional fr units
              - Drive sizes with CSS variables for responsive fit (mobile vs. >=sm)
            */}
            <div
              ref={trackRef}
              className="relative grid grid-flow-col auto-cols-[var(--wrap)] items-center justify-center gap-[var(--gap)] [--step:52px] sm:[--step:58px] [--wrap:var(--step)] [--inner:calc(var(--wrap)-2px)] [--gap:12px] sm:[--gap:24px]"
              style={{ perspective: "900px", transformStyle: "preserve-3d" }}
            >
              {/* Circles */}
              {STEPS.map((s, i) => (
                <GlassStep
                  key={s.key}
                  ref={(el) => (stepRefs.current[i] = el)}
                  status={statuses[i]}
                  showRing={activeIndex === i}
                  firstMount={firstRing && activeIndex === 0}
                  burstActive={burst}
                  introKey={introKey}
                >
                  <s.icon />
                </GlassStep>
              ))}
            </div>
          </LayoutGroup>
        </div>
      </div>

      {/* BOTTOM HALF: static content */}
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
  { status, children, showRing, firstMount, burstActive, introKey },
  ref
) {
  return (
    // Mark the wrapper as a layout participant so Framer reads stable boxes
    <motion.div
      ref={ref}
      layout="position"
      className="relative z-10 box-border mx-auto grid place-items-center w-[var(--wrap)] h-[var(--wrap)] border border-white/12 rounded-full"
      style={{ willChange: "transform, filter, opacity" }}
    >
      {/* Shared green ring (layoutId) — fits exactly via inset-0 */}
      {showRing && (
        <motion.div
          key={`ring-${introKey}`}
          layoutId="green-ring"
          layout // opt-in layout ensures Framer uses element box, avoids 1f mismatch
          className="absolute inset-0 pointer-events-none rounded-full"
          initial={firstMount ? { scale: INTRO_START_SCALE, opacity: 0 } : false}
          animate={firstMount ? { scale: 1, opacity: 1 } : {}}
          transition={{
            layout: firstMount ? undefined : { type: "spring", stiffness: 360, damping: 40 },
            scale: firstMount ? { duration: POP_IN_MS / 1000, ease: EASE_CLICK1 } : undefined,
            opacity: firstMount ? { duration: (POP_IN_MS / 1000) * 0.8 } : undefined,
          }}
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
            zIndex: 40,
            willChange: "transform, opacity, box-shadow",
          }}
        />
      )}

      {/* Outro burst ring — appears on ALL circles, scales up + fades out */}
      {burstActive && (
        <motion.div
          className="absolute inset-0 pointer-events-none rounded-full"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: [0, 1, 0], scale: [0.96, 1.08, BURST_SCALE] }}
          transition={{ duration: BURST_MS / 1000, times: [0, 0.18, 1] }}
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
          "relative box-border grid place-items-center w-[var(--inner)] h-[var(--inner)] rounded-full overflow-hidden",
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
    </motion.div>
  );
});
