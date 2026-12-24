"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Music2 } from "lucide-react";

const midiToFreq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

const CHORDS: number[][] = [
  [50, 57, 60, 64, 65],
  [46, 53, 57, 62, 65],
  [53, 60, 64, 69],
  [48, 55, 62, 64, 67],
];

const PLUCK_SCALE = [62, 65, 67, 69, 72, 74, 77];

export function SiteAmbientPlayer() {
  const [playing, setPlaying] = useState(false);
  const [hidden, setHidden] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<number[]>([]);
  const chordIndexRef = useRef(0);
  const playingRef = useRef(false);
  const pluckCounterRef = useRef(0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (window.location.pathname.startsWith("/admin")) {
      setHidden(true);
    }
  }, []);

  const startSynth = useCallback(() => {
    if (playingRef.current) return;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return;

    const ctx = new AudioCtor();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.value = 1.0;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.knee.value = 18;
    comp.ratio.value = 6;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;
    master.connect(comp);
    comp.connect(ctx.destination);

    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.34;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.value = 1800;
    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(master);

    const padGain = ctx.createGain();
    padGain.gain.value = 1.0;
    padGain.connect(master);

    const scheduleChord = (index: number) => {
      if (!ctxRef.current || ctxRef.current.state === "closed") return;
      const chord = CHORDS[index % CHORDS.length];
      const now = ctx.currentTime + 0.08;
      const dur = 8;

      chord.forEach((midi) => {
        const freq = midiToFreq(midi);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 850;
        filter.Q.value = 0.6;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.075, now + 2.2);
        g.gain.setValueAtTime(0.075, now + dur - 2.4);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        const o1 = ctx.createOscillator();
        o1.type = "sine";
        o1.frequency.value = freq;

        const o2 = ctx.createOscillator();
        o2.type = "triangle";
        o2.frequency.value = freq;
        o2.detune.value = 5;

        o1.connect(filter);
        o2.connect(filter);
        filter.connect(g);
        g.connect(padGain);

        o1.start(now);
        o2.start(now);
        o1.stop(now + dur + 0.1);
        o2.stop(now + dur + 0.1);
      });

      const subFreq = midiToFreq(chord[0] - 12);
      const sub = ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.value = subFreq;

      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.exponentialRampToValueAtTime(0.09, now + 1.6);
      sg.gain.setValueAtTime(0.09, now + dur - 2.0);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      sub.connect(sg);
      sg.connect(master);
      sub.start(now);
      sub.stop(now + dur + 0.1);
    };

    scheduleChord(0);
    chordIndexRef.current = 1;

    const chordTimer = window.setInterval(() => {
      scheduleChord(chordIndexRef.current);
      chordIndexRef.current += 1;
    }, 8000);
    timersRef.current.push(chordTimer);

    const pluckTimer = window.setInterval(() => {
      if (ctx.state !== "running") return;
      pluckCounterRef.current += 1;
      if (pluckCounterRef.current % 3 === 0) return;

      const midi = PLUCK_SCALE[Math.floor(Math.random() * PLUCK_SCALE.length)];
      const freq = midiToFreq(midi);
      const now = ctx.currentTime + 0.02;

      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = freq;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.085, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

      o.connect(g);
      g.connect(delay);
      g.connect(master);
      o.start(now);
      o.stop(now + 2.3);
    }, 1300);
    timersRef.current.push(pluckTimer);

    playingRef.current = true;
    setPlaying(true);

    const tryResume = () => {
      if (!ctxRef.current) return;
      if (ctxRef.current.state === "suspended") {
        ctxRef.current.resume().catch(() => {});
      }
    };
    tryResume();

    if (ctx.state !== "running") {
      const events = [
        "pointerdown",
        "touchstart",
        "keydown",
        "scroll",
        "click",
      ] as const;
      const onGesture = () => {
        tryResume();
        events.forEach((ev) => window.removeEventListener(ev, onGesture));
      };
      events.forEach((ev) =>
        window.addEventListener(ev, onGesture, { passive: true })
      );
    }
  }, []);

  useEffect(() => {
    if (startedRef.current || hidden) return;
    startedRef.current = true;
    startSynth();
    return () => {
      timersRef.current.forEach((id) => window.clearInterval(id));
      timersRef.current = [];
      ctxRef.current?.close().catch(() => {});
    };
  }, [startSynth, hidden]);

  const handleTap = () => {
    if (ctxRef.current && ctxRef.current.state === "suspended") {
      ctxRef.current.resume().catch(() => {});
    }
    if (!playingRef.current) {
      startSynth();
    }
  };

  if (hidden) return null;

  return (
    <div className="fixed bottom-3 right-2.5 z-50">
      <button
        type="button"
        onClick={handleTap}
        aria-label="Ambient music"
        className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#0E1118]/90 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#DCE3EE] shadow-[0_6px_20px_rgba(0,0,0,0.45)] backdrop-blur-md transition hover:border-[#539DB6]/50 hover:text-white active:scale-95"
      >
        <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="eq-bar-slow w-[2px] rounded-full bg-gradient-to-t from-[#FF5F21] to-[#7CC2D8]"
              style={{
                height: "10px",
                animationDelay: `${i * 260}ms`,
                animationDuration: `${1900 + i * 180}ms`,
                animationPlayState: playing ? "running" : "paused",
                opacity: playing ? 1 : 0.45,
              }}
            />
          ))}
        </span>
        <Music2 className="h-3 w-3 text-[#FFB38A]" />
        <span>{playing ? "Play Music" : "Tap to Play"}</span>
      </button>
    </div>
  );
}
