import { AnimatePresence, animate, motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { TOPICS, type Tone } from "./content";
import { connect, detectHost, type Cursor, type NavState } from "./sync";
import { B, LITE } from "./perf";
import { Asterisk, EASE, ViewBody } from "./views";

const N = TOPICS.length;
// Dos escenarios fijos: horizontal (1600×900) y vertical para celular (900×1600).
// La tarjeta central de cada uno es el rectángulo donde nace y muere la vista de tema.
type Layout = { portrait: boolean; W: number; H: number; card: { x: number; y: number; w: number; h: number; r: number }; spacing: number };
const LAND: Layout = { portrait: false, W: 1600, H: 900, card: { x: 600, y: 230, w: 880, h: 440, r: 36 }, spacing: 300 };
const PORT: Layout = { portrait: true, W: 900, H: 1600, card: { x: 60, y: 670, w: 780, h: 640, r: 44 }, spacing: 330 };
const LayoutCtx = createContext<Layout>(LAND);
const clipCard = (L: Layout) =>
  `inset(${L.card.y}px ${L.W - L.card.x - L.card.w}px ${L.H - L.card.y - L.card.h}px ${L.card.x}px round ${L.card.r}px)`;
const CLIP_FULL = "inset(0px 0px 0px 0px round 0px)";
const MORPH_MS = LITE ? 700 : 900;

const TONE_BG: Record<Tone, string> = { evergreen: "#0a0e18", offwhite: "#fafaf7", grass: "#4785ff", aqua: "#e8eefb" };
const mod = (a: number, n: number) => ((a % n) + n) % n;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Nav = { topic: number | null; view: number };

/* ---------- Escala del escenario ---------- */
function useStage() {
  const [st, setSt] = useState({ scale: 1, L: LAND });
  useLayoutEffect(() => {
    const f = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const L = w / h < 0.85 ? PORT : LAND;
      setSt({ scale: Math.min(w / L.W, h / L.H), L });
    };
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return st;
}

/* ---------- Carrusel vertical infinito ---------- */
function WheelCard({ i, offset, onPick }: { i: number; offset: MotionValue<number>; onPick: (i: number) => void }) {
  const t = TOPICS[i];
  const { spacing, portrait } = useContext(LayoutCtx);
  const p = useTransform(offset, (o) => {
    let d = mod(i - o, N);
    if (d > N / 2) d -= N;
    return d;
  });
  const y = useTransform(p, (d) => Math.sign(d) * (Math.abs(d) ** 0.82) * spacing);
  const scale = useTransform(p, (d) => 1 - Math.min(Math.abs(d), 3) * 0.1);
  const rotateX = useTransform(p, (d) => -d * 9);
  const opacity = useTransform(p, (d) => Math.max(0, 1 - Math.max(0, Math.abs(d) - 0.6) * (portrait ? 0.95 : 0.55)));
  const zIndex = useTransform(p, (d) => 100 - Math.round(Math.abs(d) * 10));
  const filter = useTransform(p, (d) => (LITE ? "none" : `blur(${Math.max(0, Math.abs(d) - 0.5) * 3}px)`));
  const pointerEvents = useTransform(p, (d) => (Math.abs(d) < 2.2 ? "auto" : "none"));

  return (
    <motion.div
      className={`card tone-${t.tone}`}
      style={{ y, scale, rotateX, opacity, zIndex, filter, pointerEvents }}
      data-card={i}
      onClick={() => onPick(i)}
    >
      <div className="card-top">
        <span>{String(i + 1).padStart(2, "0")}</span>
        <span>{t.tag}</span>
      </div>
      <div className="card-title">{t.title}</div>
      <div className="card-enter">
        <span className="dot" />
        {t.views.length} vistas
      </div>
      <Asterisk className="card-ast" />
    </motion.div>
  );
}

function Hub({ offset, onPick, onDrag }: { offset: MotionValue<number>; onPick: (i: number) => void; onDrag: (dy: number, phase: "move" | "end", v: number) => void }) {
  const drag = useRef<{ y: number; last: number; t: number; v: number; moved: boolean } | null>(null);
  return (
    <div className="hub tone-offwhite" style={{ background: "var(--offwhite)" }}>
      <div className="hub-side">
        <div>
          <div className="hub-wordmark-text">ATLETA<span>.</span></div>
        </div>
        <div>
          <motion.div className="hub-title" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE }}>
            Atleta
            <br />
            <em>Multideporte.</em>
          </motion.div>
          <div className="hub-meta" style={{ marginTop: 28 }}>
            Arturo Gómez
            <br />
            Propuesta para All In Your Mind
            <br />
            9 de diciembre de 2026
          </div>
        </div>
        <div className="hub-hint hint-desktop">
          <span>
            <span className="kbd">↑↓</span>explorar
          </span>
          <span>
            <span className="kbd">enter</span>abrir
          </span>
          <span>
            <span className="kbd">c</span>contexto
          </span>
        </div>
        <div className="hub-hint hint-touch">desliza para explorar · toca para abrir</div>
      </div>
      <div
        className="wheel"
        onPointerDown={(e) => {
          drag.current = { y: e.clientY, last: e.clientY, t: performance.now(), v: 0, moved: false };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const now = performance.now();
          const dy = e.clientY - d.last;
          d.v = dy / Math.max(1, now - d.t);
          d.last = e.clientY;
          d.t = now;
          if (Math.abs(e.clientY - d.y) > 6) d.moved = true;
          if (d.moved) onDrag(dy, "move", 0);
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          if (d.moved) {
            onDrag(0, "end", d.v);
          } else {
            const el = document.elementsFromPoint(e.clientX, e.clientY).find((x) => (x as HTMLElement).dataset?.card) as HTMLElement | undefined;
            if (el) onPick(Number(el.dataset.card));
          }
        }}
      >
        {TOPICS.map((_, i) => (
          <WheelCard key={i} i={i} offset={offset} onPick={() => {}} />
        ))}
      </div>
    </div>
  );
}

/* ---------- Vista de tema (nace de la tarjeta) ---------- */
function TopicView({
  topic,
  view,
  ctxOpen,
  onBack,
  onView,
  onNext,
  onPrev,
  onCtx,
}: {
  topic: number;
  view: number;
  ctxOpen: boolean;
  onBack: () => void;
  onView: (v: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onCtx: () => void;
}) {
  const t = TOPICS[topic];
  const v = t.views[view];
  const last = view === t.views.length - 1;
  const L = useContext(LayoutCtx);
  const clip = clipCard(L);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  // En móvil el contenido se monta cuando termina la expansión: así la GPU no hace ambas cosas a la vez.
  const [ready, setReady] = useState(!LITE);
  return (
    <motion.div
      className={`topic tone-${t.tone}`}
      initial={{ clipPath: clip }}
      animate={{ clipPath: CLIP_FULL, transition: { duration: MORPH_MS / 1000, ease: [0.76, 0, 0.24, 1] } }}
      onAnimationComplete={() => setReady(true)}
      exit={{ clipPath: clip, transition: { duration: MORPH_MS / 1000, ease: [0.76, 0, 0.24, 1], delay: 0.1 } }}
      onPointerDown={(e) => {
        swipe.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const st = swipe.current;
        swipe.current = null;
        if (!st || (e.target as HTMLElement).closest("button, .ctx-panel")) return;
        const dx = e.clientX - st.x;
        const dy = e.clientY - st.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? onNext() : onPrev();
        if (Math.abs(dy) > 80 && dy > 0 && Math.abs(dy) > Math.abs(dx)) return onBack();
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) onNext();
      }}
    >
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.45, duration: 0.5 } }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
        <div className="topic-bar">
          <button className="topic-back" onClick={onBack} aria-label="Volver a las tarjetas">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
            {String(topic + 1).padStart(2, "0")} · {t.title}
          </button>
          <div className="progress">
            {t.views.map((_, i) => (
              <button key={i} onClick={() => onView(i)} aria-label={`Vista ${i + 1}`}>
                <motion.span initial={false} animate={{ scaleX: i <= view ? 1 : 0 }} transition={{ duration: 0.6, ease: EASE }} />
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={true}>
          {ready && (
          <motion.div
            key={view}
            className={`view${v.k === "fin" ? " fin" : ""}`}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, y: -18, ...B(8), transition: { duration: 0.32, ease: [0.4, 0, 1, 1] } }}
          >
            <ViewBody v={v} />
          </motion.div>
          )}
        </AnimatePresence>

        <button className="side-arrow left" onClick={onPrev} aria-label="Anterior">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button className="side-arrow right" onClick={onNext} aria-label="Siguiente">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <AnimatePresence>
          {ctxOpen && v.ctx && (
            <motion.div
              key={`${topic}-${view}`}
              className="ctx-panel"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              {v.ctx}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="topic-foot">
          <button className="ctx-btn" aria-pressed={ctxOpen} onClick={onCtx} style={{ visibility: v.ctx ? "visible" : "hidden" }}>
            <i>i</i>contexto
          </button>
          <button className="next-hint" onClick={onNext}>
            {last ? (topic < N - 1 ? `siguiente: ${TOPICS[topic + 1].title}` : "volver al inicio") : "siguiente"}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- Cursor del orador ---------- */
function HostCursor({ c }: { c: Cursor }) {
  const x = useSpring(c.x, { stiffness: 500, damping: 40 });
  const y = useSpring(c.y, { stiffness: 500, damping: 40 });
  useEffect(() => {
    x.set(c.x);
    y.set(c.y);
  }, [c, x, y]);
  return (
    <motion.div className="cursor" style={{ x, y }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <svg viewBox="0 0 24 24">
        <path d="M4 3l7 18 2.6-7.4L21 11z" fill="#f2b705" stroke="#0a0e18" strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
      <span>Arturo</span>
    </motion.div>
  );
}

/* ---------- App ---------- */
export default function App() {
  const { scale, L } = useStage();
  const [nav, setNav] = useState<Nav>({ topic: null, view: 0 });
  const navRef = useRef(nav);
  navRef.current = nav;
  const [ctxOpen, setCtxOpen] = useState(false);
  const offset = useMotionValue(0);
  const offsetAnim = useRef<ReturnType<typeof animate> | null>(null);
  const seq = useRef(0);
  const [hubIndex, setHubIndex] = useState(0);
  const hubRef = useRef(0);

  // Sincronía
  const [isHost] = useState(detectHost);
  const [following, setFollowing] = useState(true);
  const followingRef = useRef(true);
  followingRef.current = following;
  const [peers, setPeers] = useState({ viewers: 0, hostOnline: false });
  const [hostState, setHostState] = useState<NavState | null>(null);
  const hostStateRef = useRef<NavState | null>(null);
  const [cursor, setCursor] = useState<Cursor | null>(null);
  const syncRef = useRef<ReturnType<typeof connect> | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Índice central del carrusel
  useEffect(
    () =>
      offset.on("change", (o) => {
        const i = mod(Math.round(o), N);
        if (i !== hubRef.current) {
          hubRef.current = i;
          setHubIndex(i);
        }
      }),
    [offset],
  );

  const targetRef = useRef(0);
  const snapTo = useCallback(
    (target: number, velocity = 0) => {
      targetRef.current = target;
      offsetAnim.current?.stop();
      offsetAnim.current = animate(offset, target, { type: "spring", stiffness: 140, damping: 22, velocity });
    },
    [offset],
  );

  const rotateTo = useCallback(
    (i: number) => {
      const base = Math.round(offset.get());
      let d = mod(i - base, N);
      if (d > N / 2) d -= N;
      snapTo(base + d);
      return Math.abs(d) + Math.abs(base - offset.get());
    },
    [offset, snapTo],
  );

  /** Lleva la presentación a un estado, encadenando cerrar → girar → abrir para que todo cambio sea una sola animación. */
  const goTo = useCallback(
    async (target: Nav, hub?: number) => {
      const my = ++seq.current;
      const cur = navRef.current;
      if (cur.topic !== null && target.topic === cur.topic) {
        setNav({ topic: cur.topic, view: target.view });
        return;
      }
      if (cur.topic !== null) {
        setNav({ topic: null, view: 0 });
        setCtxOpen(false);
        await sleep(MORPH_MS + 100);
        if (my !== seq.current) return;
      }
      const dest = target.topic ?? hub;
      if (dest !== undefined) {
        const dist = rotateTo(dest);
        if (target.topic !== null && dist > 0.05) await sleep(Math.min(900, 380 + dist * 140));
        if (my !== seq.current) return;
      }
      if (target.topic !== null) setNav({ topic: target.topic, view: target.view });
    },
    [rotateTo],
  );

  // Acciones del usuario (en invitados, cualquier acción propia deja de seguir al orador)
  const userAct = useCallback(() => {
    if (!isHost && followingRef.current && hostStateRef.current) setFollowing(false);
  }, [isHost]);

  const open = useCallback(
    (i: number) => {
      userAct();
      if (mod(Math.round(offset.get()), N) === i && Math.abs(offset.get() - Math.round(offset.get())) < 0.2) goTo({ topic: i, view: 0 });
      else rotateTo(i);
    },
    [goTo, offset, rotateTo, userAct],
  );

  const next = useCallback(() => {
    userAct();
    const { topic, view } = navRef.current;
    if (topic === null) return goTo({ topic: hubRef.current, view: 0 });
    if (view < TOPICS[topic].views.length - 1) return goTo({ topic, view: view + 1 });
    if (topic < N - 1) return goTo({ topic: topic + 1, view: 0 });
    return goTo({ topic: null, view: 0 }, 0);
  }, [goTo, userAct]);

  const prev = useCallback(() => {
    userAct();
    const { topic, view } = navRef.current;
    if (topic === null) return;
    if (view > 0) return goTo({ topic, view: view - 1 });
    goTo({ topic: null, view: 0 }, topic);
  }, [goTo, userAct]);

  const back = useCallback(() => {
    userAct();
    const { topic } = navRef.current;
    if (topic !== null) goTo({ topic: null, view: 0 }, topic);
  }, [goTo, userAct]);

  // Teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const inTopic = navRef.current.topic !== null;
      const k = e.key;
      if (k === "c" || k === "C") {
        setCtxOpen((o) => !o);
        return;
      }
      if (/^[1-9]$/.test(k) && Number(k) <= N) {
        userAct();
        goTo({ topic: Number(k) - 1, view: 0 });
        return;
      }
      if (inTopic) {
        if (k === "ArrowRight" || k === " " || k === "PageDown" || k === "Enter") next();
        else if (k === "ArrowLeft" || k === "PageUp" || k === "Backspace") prev();
        else if (k === "Escape" || k === "ArrowUp") back();
        else return;
      } else {
        if (k === "ArrowDown" || k === "ArrowRight") {
          userAct();
          snapTo(targetRef.current + 1);
        } else if (k === "ArrowUp" || k === "ArrowLeft") {
          userAct();
          snapTo(targetRef.current - 1);
        } else if (k === "Enter" || k === " ") next();
        else return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, goTo, next, offset, prev, snapTo, userAct]);

  // Rueda / trackpad en el carrusel: cada gesto avanza una tarjeta con animación de resorte.
  // Se acumula el delta y, al cruzar el umbral, se da un paso; la pausa evita que la inercia del trackpad brinque varias.
  useEffect(() => {
    let acc = 0;
    let lockUntil = 0;
    let resetTimer: number | undefined;
    const onWheel = (e: WheelEvent) => {
      if (navRef.current.topic !== null) return;
      e.preventDefault();
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const px = e.deltaMode === 1 ? d * 40 : d;
      const now = performance.now();
      clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => (acc = 0), 180);
      if (now < lockUntil) return;
      acc += px;
      if (Math.abs(acc) >= 40) {
        userAct();
        snapTo(targetRef.current + Math.sign(acc));
        acc = 0;
        lockUntil = now + 420;
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [snapTo, userAct]);

  const onDrag = useCallback(
    (dy: number, phase: "move" | "end", v: number) => {
      userAct();
      if (phase === "move") {
        offsetAnim.current?.stop();
        offset.set(offset.get() - dy / (300 * scale));
      } else {
        snapTo(Math.round(offset.get() - v * 1.6), -v * 3);
      }
    },
    [offset, scale, snapTo, userAct],
  );

  // Conexión
  useEffect(() => {
    const s = connect(isHost, {
      onState: (st) => {
        hostStateRef.current = st;
        setHostState(st);
        if (followingRef.current) {
          const cur = navRef.current;
          if (cur.topic !== st.topic || cur.view !== st.view) goTo({ topic: st.topic, view: st.view }, st.hub);
          else if (st.topic === null && hubRef.current !== st.hub) rotateTo(st.hub);
        }
      },
      onCursor: (c) => setCursor(c),
      onPeers: setPeers,
      getState: () => ({ ...navRef.current, hub: hubRef.current }),
    });
    syncRef.current = s;
    return () => s.close();
  }, [goTo, isHost, rotateTo]);

  // El orador emite cada cambio
  useEffect(() => {
    if (isHost) syncRef.current?.sendState({ ...nav, hub: hubIndex });
  }, [isHost, nav, hubIndex]);

  // Cursor del orador en coordenadas del escenario
  useEffect(() => {
    if (!isHost || L.portrait) return;
    const onMove = (e: PointerEvent) => {
      const r = stageRef.current?.getBoundingClientRect();
      if (!r) return;
      syncRef.current?.sendCursor((e.clientX - r.left) / scale, (e.clientY - r.top) / scale);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [isHost, scale, L.portrait]);

  const rejoin = () => {
    setFollowing(true);
    const st = hostStateRef.current;
    if (st) goTo({ topic: st.topic, view: st.view }, st.hub);
  };

  // Fondo del body = tono actual, para que el letterbox desaparezca
  const tone: Tone = nav.topic === null ? "offwhite" : TOPICS[nav.topic].tone;
  useEffect(() => {
    document.body.style.backgroundColor = TONE_BG[tone];
  }, [tone]);

  const inSync =
    !!hostState && following && hostState.topic === nav.topic && (nav.topic === null || hostState.view === nav.view);
  const showCursor = !isHost && !L.portrait && inSync && cursor && Date.now() - cursor.t < 5000;

  return (
    <div className="viewport">
      <LayoutCtx.Provider value={L}>
      <div
        ref={stageRef}
        className={`stage${L.portrait ? " portrait" : ""}`}
        style={{ width: L.W, height: L.H, transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: "50% 50%", left: "50%", top: "50%" }}
      >
        <Hub offset={offset} onPick={open} onDrag={onDrag} />
        <AnimatePresence>
          {nav.topic !== null && (
            <TopicView
              key={nav.topic}
              topic={nav.topic}
              view={nav.view}
              ctxOpen={ctxOpen}
              onBack={back}
              onNext={next}
              onPrev={prev}
              onView={(v) => {
                userAct();
                goTo({ topic: nav.topic, view: v });
              }}
              onCtx={() => setCtxOpen((o) => !o)}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>{showCursor && cursor && <HostCursor key="cursor" c={cursor} />}</AnimatePresence>
      </div>
      </LayoutCtx.Provider>

      {isHost && (
        <div className="host-badge">
          <span className="live-dot" />
          Orador · {peers.viewers} {peers.viewers === 1 ? "invitado" : "invitados"}
        </div>
      )}
      <AnimatePresence>
        {!isHost && peers.hostOnline && hostState && (
          <motion.button
            key={following ? "f" : "n"}
            className="sync-pill"
            onClick={following ? undefined : rejoin}
            initial={{ opacity: 0, y: 20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            transition={{ duration: 0.4, ease: EASE }}
            style={{ cursor: following ? "default" : "pointer" }}
          >
            <span className="live-dot" />
            {following ? "En vivo con Arturo" : "Ir con Arturo"}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
