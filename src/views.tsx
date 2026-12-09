import { animate, motion, useMotionValue, useTransform, type Variants } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { View } from "./content";
import { B, LITE } from "./perf";

export const EASE = [0.22, 1, 0.36, 1] as const;

const fmt = (n: number, dec = 0) =>
  n.toLocaleString("es-MX", { minimumFractionDigits: dec, maximumFractionDigits: dec });

/** Hijo que entra con desenfoque suave: la transición entre vistas se siente como un solo movimiento. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 28, ...B(10) },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    ...B(0),
    transition: { duration: 0.9, ease: EASE, delay: 0.12 + i * 0.08 },
  }),
};

function Rise({ i = 0, className, children, style }: { i?: number; className?: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <motion.div variants={rise} custom={i} className={className} style={style}>
      {children}
    </motion.div>
  );
}

function Count({ to, dec, prefix = "", suffix = "", delay = 0.2 }: { to: number; dec?: number; prefix?: string; suffix?: string; delay?: number }) {
  const decimals = dec ?? (Number.isInteger(to) ? 0 : 2);
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => prefix + fmt(v, decimals));
  useEffect(() => {
    const c = animate(mv, to, { duration: to === 0 ? 0.01 : 1.6, ease: [0.16, 1, 0.3, 1], delay });
    return () => c.stop();
  }, [to, mv, delay]);
  return (
    <>
      <motion.span>{text}</motion.span>
      {suffix && <small>{suffix}</small>}
    </>
  );
}

function Lines({ lines, accent = [], serif }: { lines: string[]; accent?: number[]; serif?: boolean }) {
  return (
    <div className={`lines${serif ? " serif" : ""}${accent.length ? " has-accent" : ""}`}>
      {lines.map((l, i) => (
        <span key={i} className={`line${accent.includes(i) ? " accent" : ""}`}>
          <motion.span
            variants={{
              hidden: { y: "105%" },
              show: { y: "0%", transition: { duration: 1, ease: EASE, delay: 0.15 + i * 0.12 } },
            }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </div>
  );
}

function Arrow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Asterisk({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="350 350 300 300" fill="currentColor" className={className} style={style} aria-hidden>
      <path d="M610.44,536.97c-1.4-7.24-5.3-13.15-10.96-16.63l-37.12-22.84,36.18-22.33c12.65-7.8,16.9-23.78,9.88-37.18-3.43-6.54-9.52-11.56-16.71-13.76-6.74-2.06-13.8-1.39-19.9,1.88l-38.51,20.69-1.52-41.21c-.53-14.61-12.04-26.08-26.42-26.6-.39-.01-.79-.02-1.19-.02-12.94.08-27.43,9.92-28.28,25.69l-2.27,42.32-43.56-21.96c-14.51-7.32-30.77.28-37.52,11.51-3.81,6.35-4.96,15-3,22.58,1.73,6.7,5.76,12.17,11.35,15.41l38.91,22.51c.8.47,1.56.99,2.34,1.64l-39.6,25c-13.77,8.69-18.37,26.43-10.49,40.39,3.7,6.56,10.1,11.5,17.55,13.54,7.76,2.13,15.93,1.07,23.01-3l40.11-23.03c.02.17.03.32.03.46l1.69,40.61c.5,12.07,8.69,23.37,19.48,26.84,2.83.92,5.68,1.41,8.46,1.51,9.2.33,17.73-3.65,23.06-11.18,6.82-9.63,7.54-21.2,7.48-29.07l-.21-32.71,33.27,17.86c15.56,8.36,30.84,5.97,39.87-6.24,4.39-5.94,6.15-14.63,4.59-22.68Z" />
    </svg>
  );
}

/* ---------- Vistas ---------- */

function Statement({ v }: { v: Extract<View, { k: "statement" }> }) {
  return (
    <>
      {v.eyebrow && (
        <Rise className={`eyebrow${v.eyebrow.startsWith("✓") ? " chip" : ""}`}>{v.eyebrow}</Rise>
      )}
      <Lines lines={v.lines} accent={v.accent} serif={v.serif} />
    </>
  );
}

function highlight(code: string) {
  const parts = code.split(/(\bfunction\b|\bconst\b|\breturn\b)/g);
  return parts.map((p, i) => (/^(function|const|return)$/.test(p) ? <span key={i} className="kw">{p}</span> : <span key={i}>{p}</span>));
}

function Typewriter({ v }: { v: Extract<View, { k: "type" }> }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let i = 0;
    let t: number;
    const tick = () => {
      i++;
      setN(i);
      if (i < v.code.length) t = window.setTimeout(tick, v.code[i - 1] === "\n" ? 140 : 22 + Math.random() * 30);
    };
    t = window.setTimeout(tick, 600);
    return () => clearTimeout(t);
  }, [v.code]);
  const done = n >= v.code.length;
  return (
    <>
      <Rise className="code">
        {highlight(v.code.slice(0, n))}
        <motion.span className="caret" animate={done ? { opacity: [1, 0, 1] } : { opacity: 1 }} transition={done ? { duration: 1.1, repeat: Infinity } : {}} />
      </Rise>
      <Rise i={2} className="type-caption">{v.caption}</Rise>
    </>
  );
}

const SNIPPETS = [
  "export const createRoutine = (input) => ({",
  "  discipline: 'swim',",
  "  endurance: { steps: [...] },",
  "});",
  "const zones = await trpc.zones.list.query({ athleteId });",
  "ecos = minutes * zonePoints * sportFactor;",
  "await trpc.plans.schedule.mutate({ planId, athleteId });",
  "it('calcula los ECOs de la semana', () => {",
  "  expect(week.ecos).toBe(779);",
  "zones: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'],",
  "import { estimate } from '@atleta/endurance';",
  "rpe: 7, comment: 'Serie dura al final',",
];

function Stream({ v }: { v: Extract<View, { k: "stream" }> }) {
  const cols = useMemo(
    () =>
      Array.from({ length: LITE ? 3 : 6 }, (_, c) =>
        Array.from({ length: LITE ? 40 : 80 }, (_, r) => SNIPPETS[(r * 7 + c * 5) % SNIPPETS.length]).join("\n"),
      ),
    [],
  );
  return (
    <>
      <div className="stream" aria-hidden>
        {cols.map((col, c) => (
          <motion.div
            key={c}
            className="stream-col"
            initial={{ y: c % 2 ? "-50%" : "0%", opacity: 0 }}
            animate={{ y: c % 2 ? "0%" : "-50%", opacity: 1 }}
            transition={{ y: { duration: 40 + c * 6, ease: "linear", repeat: Infinity, repeatType: "loop" }, opacity: { duration: 1.2 } }}
          >
            {col}
            {"\n"}
            {col}
          </motion.div>
        ))}
      </div>
      <Lines lines={v.lines} accent={v.accent} />
    </>
  );
}

function BigNumber({ v }: { v: Extract<View, { k: "number" }> }) {
  return (
    <>
      <Rise className="big-number">
        <Count to={v.value} prefix={v.prefix} />
        {v.suffix}
      </Rise>
      <Rise i={2} className="big-label">{v.label}</Rise>
      {v.sub && <Rise i={3} className="big-sub">{v.sub}</Rise>}
    </>
  );
}

function Stats({ v }: { v: Extract<View, { k: "stats" }> }) {
  return (
    <>
      {v.eyebrow && <Rise className="eyebrow">{v.eyebrow}</Rise>}
      <div className="stat-row" style={{ gridTemplateColumns: `repeat(${v.items.length}, 1fr)` }}>
        {v.items.map((it, i) => (
          <Rise key={i} i={i + 1} className="stat">
            <div className="stat-v">
              <Count to={it.value} prefix={it.prefix} suffix={it.suffix} delay={0.3 + i * 0.1} />
            </div>
            <div className="stat-l">{it.label}</div>
          </Rise>
        ))}
      </div>
    </>
  );
}

function Compare({ v }: { v: Extract<View, { k: "compare" }> }) {
  return (
    <>
      {v.eyebrow && <Rise className="eyebrow">{v.eyebrow}</Rise>}
      <div className="compare">
        {v.rows.map((r, i) => (
          <Rise key={i} i={i + 1} className="cmp-row">
            <div className="cmp-label">{r.label}</div>
            <div className="cmp-before">{r.before}</div>
            <Arrow className="cmp-arrow" />
            <motion.div
              className="cmp-after"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.7 + i * 0.15 }}
            >
              {r.after}
            </motion.div>
          </Rise>
        ))}
      </div>
    </>
  );
}

function Chart({ v }: { v: Extract<View, { k: "chart" }> }) {
  const W = 1344;
  const H = 520;
  const max = 6000;
  const minW = 1;
  const maxW = 16;
  const x = (w: number) => ((w - minW) / (maxW - minW)) * W;
  const y = (val: number) => H - (val / max) * H;
  const d = v.points.map((p, i) => `${i ? "L" : "M"}${x(p.w).toFixed(1)},${y(p.v).toFixed(1)}`).join(" ");
  const last = v.points[v.points.length - 1];
  const area = `${d} L${x(last.w)},${H} L${x(v.points[0].w)},${H} Z`;
  return (
    <>
      <Rise className="eyebrow">{v.eyebrow}</Rise>
      <div className="chart-wrap">
        <svg viewBox={`0 0 ${W} ${H + 40}`} width={W} height={H + 40} aria-label="Pruebas del backend por semana: de 0 a 5,795">
          {[0, 2000, 4000, 6000].map((t) => (
            <g key={t}>
              <line x1={0} x2={W} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} />
              <text x={0} y={y(t) - 10} className="chart-axis">{fmt(t)}</text>
            </g>
          ))}
          {[1, 4, 8, 12, 16].map((w) => (
            <text key={w} x={x(w)} y={H + 34} className="chart-axis" textAnchor={w === 1 ? "start" : w === 16 ? "end" : "middle"}>
              sem {w}
            </text>
          ))}
          <motion.path d={area} fill="var(--accent)" initial={{ opacity: 0 }} animate={{ opacity: 0.12 }} transition={{ delay: 1.4, duration: 1 }} />
          <motion.path
            d={d}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.8, ease: [0.65, 0, 0.35, 1], delay: 0.3 }}
          />
          {v.points.map((p, i) => (
            <motion.circle
              key={p.w}
              cx={x(p.w)}
              cy={y(p.v)}
              r={8}
              fill="var(--bg)"
              stroke="var(--accent)"
              strokeWidth={4}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              style={{ transformOrigin: `${x(p.w)}px ${y(p.v)}px` }}
              transition={{ delay: 0.3 + (i / (v.points.length - 1)) * 1.8, type: "spring", stiffness: 400, damping: 18 }}
            />
          ))}
        </svg>
        <Rise i={3} className="chart-big">
          <div className="stat-v">
            <Count to={last.v} delay={0.5} />
          </div>
          <div className="stat-l">pruebas en cada PR</div>
        </Rise>
      </div>
    </>
  );
}

function Merge({ v }: { v: Extract<View, { k: "merge" }> }) {
  const merged = Boolean(v.into);
  const n = v.apps.length;
  const spread = 268;
  return (
    <>
      <div className="merge">
        {v.apps.map((a, i) => {
          const left = 672 - 124 + (i - (n - 1) / 2) * spread;
          return (
            <motion.div
              key={a}
              className="app-card"
              style={{ left }}
              initial={{ opacity: 0, y: 40, ...B(8) }}
              animate={
                merged
                  ? {
                      opacity: [0, 1, 1, 0],
                      y: [40, 0, 0, -10],
                      x: [0, 0, 0, (672 - 124 - left)],
                      scale: [1, 1, 1, 0.6],
                      ...(LITE ? {} : { filter: ["blur(8px)", "blur(0px)", "blur(0px)", "blur(0px)"] }),
                    }
                  : { opacity: 1, y: 0, ...B(0) }
              }
              transition={
                merged
                  ? { duration: 2.1, times: [0, 0.28, 0.62, 1], ease: EASE, delay: 0.25 + i * 0.04 }
                  : { duration: 0.9, ease: EASE, delay: 0.15 + i * 0.08 }
              }
            >
              <div className="app-name">{a}</div>
              <div>
                <div className="bar" style={{ width: "80%" }} />
                <div className="bar" style={{ width: "55%", marginTop: 8 }} />
              </div>
              <div className="app-file">
                zones-aiym.ts
                <br />
                endurance/
                <br />
                plans/
              </div>
            </motion.div>
          );
        })}
        {merged && (
          <motion.div
            className="merge-into"
            initial={{ opacity: 0, scale: 0.45 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ opacity: { delay: 1.55, duration: 0.35 }, scale: { delay: 1.55, type: "spring", stiffness: 170, damping: 19 } }}
          >
            <div className="mi-name">{v.into}</div>
            <div className="mi-apps">
              {v.apps.map((a) => (
                <span key={a}>{a}</span>
              ))}
            </div>
          </motion.div>
        )}
      </div>
      <motion.div
        className="merge-caption"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: merged ? 2.0 : 0.8, duration: 0.9, ease: EASE }}
      >
        {v.caption}
      </motion.div>
    </>
  );
}

function Chips({ v }: { v: Extract<View, { k: "chips" }> }) {
  return (
    <>
      {v.eyebrow && <Rise className="eyebrow">{v.eyebrow}</Rise>}
      <Lines lines={[v.title]} />
      <div className="chips">
        {v.items.map((c, i) => (
          <motion.div
            key={c}
            className="chipx"
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 22, delay: 0.4 + i * 0.06 }}
          >
            {c}
          </motion.div>
        ))}
      </div>
      {v.foot && (
        <Rise i={8} className="chips-foot">
          {v.foot}
        </Rise>
      )}
    </>
  );
}

function Steps({ v }: { v: Extract<View, { k: "steps" }> }) {
  return (
    <>
      {v.eyebrow && <Rise className="eyebrow">{v.eyebrow}</Rise>}
      <Lines lines={[v.title]} />
      <div className="steps" style={{ gridTemplateColumns: `repeat(${v.steps.length}, 1fr)` }}>
        {v.steps.map((s, i) => (
          <motion.div
            key={i}
            className="step"
            initial={{ opacity: 0, y: 30, ...B(8) }}
            animate={{ opacity: 1, y: 0, ...B(0) }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.5 + i * 0.14 }}
          >
            <div className="step-t">{s.t}</div>
            <div className="step-d">{s.d}</div>
          </motion.div>
        ))}
      </div>
    </>
  );
}

function Quote({ v }: { v: Extract<View, { k: "quote" }> }) {
  const words = v.text.split(" ");
  return (
    <div className="quote">
      <span className="qm">“</span>
      {words.map((w, i) => (
        <motion.span
          key={i}
          style={{ display: "inline-block", whiteSpace: "pre" }}
          variants={{
            hidden: { opacity: 0, y: 14, ...B(8) },
            show: { opacity: 1, y: 0, ...B(0), transition: { duration: 0.7, ease: EASE, delay: 0.15 + i * 0.045 } },
          }}
        >
          {w + (i < words.length - 1 ? " " : "")}
        </motion.span>
      ))}
      <span className="qm">”</span>
    </div>
  );
}

function Phones({ v }: { v: Extract<View, { k: "phones" }> }) {
  const n = v.apps.length;
  return (
    <>
      <Lines lines={[v.title]} />
      <div className="phones">
        {v.apps.map((a, i) => {
          const off = i - (n - 1) / 2;
          return (
            <motion.div
              key={a}
              className="phone"
              initial={{ opacity: 0, x: 0, y: 80, rotate: 0 }}
              animate={{ opacity: 1, x: off * 270, y: Math.abs(off) * 22, rotate: off * 4 }}
              transition={{ duration: 1.2, ease: EASE, delay: 0.3 + Math.abs(off) * 0.08 }}
              style={{ zIndex: 10 - Math.abs(off) }}
            >
              <div className="notch" />
              <div className="ph-head">
                <Asterisk />
                {a}
              </div>
              {[0, 1, 2].map((k) => (
                <div key={k} className="ph-item">
                  <div className="ph-img" style={{ background: k === 1 ? "var(--grass)" : k === 2 ? "#d2f0be" : undefined }} />
                  <div className="ph-lines">
                    <i style={{ width: `${70 - k * 10}%` }} />
                    <i style={{ width: `${40 + k * 8}%` }} />
                  </div>
                </div>
              ))}
              <div className="ph-btn">Pagar</div>
              <div className="ph-label">Atleta</div>
            </motion.div>
          );
        })}
      </div>
    </>
  );
}

function Versus({ v }: { v: Extract<View, { k: "versus" }> }) {
  const a = useRef<HTMLVideoElement>(null);
  const b = useRef<HTMLVideoElement>(null);
  const ended = useRef(0);
  const restart = () => {
    ended.current = 0;
    for (const el of [a.current, b.current]) {
      if (!el) continue;
      el.currentTime = 0;
      el.play().catch(() => {});
    }
  };
  useEffect(() => {
    const t = window.setTimeout(restart, 900);
    return () => clearTimeout(t);
  }, []);
  const onEnded = () => {
    ended.current += 1;
    if (ended.current >= 2) window.setTimeout(restart, 1800);
  };
  const phone = (ref: React.RefObject<HTMLVideoElement | null>, s: { src: string; poster: string; label: string }, i: number, accent: boolean) => (
    <motion.div
      className={`vs-col${accent ? " vs-after" : ""}`}
      initial={{ opacity: 0, y: 60, ...B(8) }}
      animate={{ opacity: 1, y: 0, ...(LITE ? {} : { filter: "blur(0px)" }) }}
      transition={{ duration: 1, ease: EASE, delay: 0.25 + i * 0.12 }}
    >
      <div className="vs-phone">
        <video ref={ref} src={s.src} poster={s.poster} muted playsInline preload="auto" onEnded={onEnded} />
      </div>
      <div className="vs-label">{s.label}</div>
    </motion.div>
  );
  return (
    <div className="vs">
      <div className="vs-text">
        {v.eyebrow && <Rise className="eyebrow">{v.eyebrow}</Rise>}
        <Lines lines={[v.title]} />
        <Rise i={3} className="vs-note">{v.note}</Rise>
        <Rise i={4}>
          <button className="vs-replay" onClick={restart}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
            repetir
          </button>
        </Rise>
      </div>
      <div className="vs-phones">
        {phone(a, v.before, 0, false)}
        {phone(b, v.after, 1, true)}
      </div>
    </div>
  );
}

function Fin() {
  return (
    <>
      <motion.div
        initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.2 }}
      >
        <Asterisk className="fin-ast" />
      </motion.div>
      <Rise i={3} className="fin-t">Gracias.</Rise>
      <Rise i={5} className="fin-m">Arturo Gómez · DEXEN Consulting · Atleta Multideporte · 2026</Rise>
    </>
  );
}

export function ViewBody({ v }: { v: View }) {
  switch (v.k) {
    case "statement":
      return <Statement v={v} />;
    case "type":
      return <Typewriter v={v} />;
    case "stream":
      return <Stream v={v} />;
    case "number":
      return <BigNumber v={v} />;
    case "stats":
      return <Stats v={v} />;
    case "compare":
      return <Compare v={v} />;
    case "chart":
      return <Chart v={v} />;
    case "merge":
      return <Merge v={v} />;
    case "chips":
      return <Chips v={v} />;
    case "steps":
      return <Steps v={v} />;
    case "quote":
      return <Quote v={v} />;
    case "phones":
      return <Phones v={v} />;
    case "versus":
      return <Versus v={v} />;
    case "fin":
      return <Fin />;
  }
}
