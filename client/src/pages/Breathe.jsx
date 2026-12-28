import { useEffect, useReducer, useRef, useState } from "react";
import { FiPlay, FiPause, FiSquare } from "react-icons/fi";
import { useT } from "../i18n/context.js";
import "./Breathe.css";

// Each phase: kind (inhale/hold/exhale) and seconds. Scale is the circle size at the end of the phase.
const PATTERNS = {
  calm: [
    { kind: "inhale", seconds: 4 },
    { kind: "exhale", seconds: 6 },
  ],
  box: [
    { kind: "inhale", seconds: 4 },
    { kind: "hold", seconds: 4 },
    { kind: "exhale", seconds: 4 },
    { kind: "hold", seconds: 4 },
  ],
  "478": [
    { kind: "inhale", seconds: 4 },
    { kind: "hold", seconds: 7 },
    { kind: "exhale", seconds: 8 },
  ],
  coherent: [
    { kind: "inhale", seconds: 5 },
    { kind: "exhale", seconds: 5 },
  ],
};

const DURATIONS = [1, 3, 5];

const initialState = { status: "idle", phase: 0, left: 0, elapsed: 0, total: 0, phaseCount: 0 };

function reducer(state, action) {
  switch (action.type) {
    case "start": {
      const phases = PATTERNS[action.pattern];
      return { status: "running", phase: 0, left: phases[0].seconds, elapsed: 0, total: action.minutes * 60, phaseCount: 1 };
    }
    case "pause":
      return { ...state, status: "paused" };
    case "resume":
      return { ...state, status: "running" };
    case "stop":
      return initialState;
    case "tick": {
      if (state.status !== "running") return state;
      const elapsed = state.elapsed + 1;
      if (state.left > 1) return { ...state, left: state.left - 1, elapsed };
      const phases = PATTERNS[action.pattern];
      const next = (state.phase + 1) % phases.length;
      // Finish at the end of a full breath once time is up.
      if (elapsed >= state.total && next === 0) return { ...initialState, status: "done" };
      return { ...state, phase: next, left: phases[next].seconds, elapsed, phaseCount: state.phaseCount + 1 };
    }
    default:
      return state;
  }
}

function useChime() {
  const context = useRef(null);
  return (frequency) => {
    try {
      context.current ??= new (window.AudioContext || window.webkitAudioContext)();
      const ctx = context.current;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.frequency.value = frequency;
      oscillator.type = "sine";
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 1.3);
    } catch {
      // audio unavailable
    }
  };
}

export default function Breathe() {
  const t = useT();
  const [pattern, setPattern] = useState("calm");
  const [minutes, setMinutes] = useState(3);
  const [sound, setSound] = useState(false);
  const [vibrate, setVibrate] = useState(false);
  const [state, dispatch] = useReducer(reducer, initialState);
  const chime = useChime();

  const phases = PATTERNS[pattern];
  const current = phases[state.phase];
  const active = state.status === "running" || state.status === "paused";

  useEffect(() => {
    if (state.status !== "running") return;
    const timer = setInterval(() => dispatch({ type: "tick", pattern }), 1000);
    return () => clearInterval(timer);
  }, [state.status, pattern]);

  // Cue each new phase.
  useEffect(() => {
    if (state.status !== "running" || state.phaseCount === 0) return;
    const kind = PATTERNS[pattern][state.phase].kind;
    if (sound) chime({ inhale: 528, hold: 440, exhale: 396 }[kind]);
    if (vibrate) navigator.vibrate?.(kind === "hold" ? 60 : 180);
    // Only on phase changes, not on every tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phaseCount]);

  // Circle size at the end of the current phase; holds keep the previous size.
  const previousKind = phases[(state.phase - 1 + phases.length) % phases.length].kind;
  const expanded = active && (current.kind === "inhale" || (current.kind === "hold" && previousKind === "inhale"));
  const remaining = Math.max(0, state.total - state.elapsed);

  return (
    <div className="page page--narrow breathe">
      <header className="page-header">
        <h1>{t("breathe.title")}</h1>
        <p>{t("breathe.subtitle")}</p>
      </header>

      <div className="breathe-stage card">
        <div
          className="breathe-circle"
          style={{
            transform: `scale(${expanded ? 1.35 : 0.85})`,
            transitionDuration: active && current.kind !== "hold" ? `${current.seconds}s` : "0.6s",
          }}
        >
          <span className="breathe-phase" aria-live="polite">
            {active ? t(`breathe.phases.${current.kind}`) : state.status === "done" ? t("breathe.done") : t("breathe.ready")}
          </span>
          {active && <span className="breathe-count">{state.left}</span>}
        </div>

        {active && (
          <p className="muted">
            {t("breathe.remaining", { time: `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}` })}
          </p>
        )}

        <div className="row breathe-controls">
          {!active ? (
            <button type="button" className="btn" onClick={() => dispatch({ type: "start", pattern, minutes })}>
              <FiPlay aria-hidden="true" /> {t(state.status === "done" ? "breathe.again" : "breathe.start")}
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => dispatch({ type: state.status === "running" ? "pause" : "resume" })}
              >
                {state.status === "running" ? <FiPause aria-hidden="true" /> : <FiPlay aria-hidden="true" />}{" "}
                {t(state.status === "running" ? "breathe.pause" : "breathe.resume")}
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => dispatch({ type: "stop" })}>
                <FiSquare aria-hidden="true" /> {t("breathe.stop")}
              </button>
            </>
          )}
        </div>
      </div>

      <section className="card breathe-settings" aria-label={t("breathe.settings")}>
        <fieldset disabled={active}>
          <legend className="field-label">{t("breathe.pattern")}</legend>
          <div className="pattern-options">
            {Object.keys(PATTERNS).map((id) => (
              <label key={id} className={`pattern-option ${pattern === id ? "is-selected" : ""}`}>
                <input type="radio" name="pattern" value={id} checked={pattern === id} onChange={() => setPattern(id)} />
                <strong>{t(`breathe.patterns.${id}.name`)}</strong>
                <span className="small muted">{t(`breathe.patterns.${id}.description`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset disabled={active}>
          <legend className="field-label">{t("breathe.duration")}</legend>
          <div className="row">
            {DURATIONS.map((value) => (
              <button key={value} type="button" className="chip" aria-pressed={minutes === value} onClick={() => setMinutes(value)}>
                {t("breathe.minutes", { count: value })}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="row">
          <label className="checkbox">
            <input type="checkbox" checked={sound} onChange={(event) => setSound(event.target.checked)} />
            {t("breathe.sound")}
          </label>
          {"vibrate" in navigator && (
            <label className="checkbox">
              <input type="checkbox" checked={vibrate} onChange={(event) => setVibrate(event.target.checked)} />
              {t("breathe.vibrate")}
            </label>
          )}
        </div>
      </section>
    </div>
  );
}
