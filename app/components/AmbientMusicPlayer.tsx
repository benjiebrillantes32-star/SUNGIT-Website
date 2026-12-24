"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Music2, Volume2, VolumeX } from "lucide-react";

const LS_VOL = "sungit_music_volume";

const midiToFreq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

const CHORDS: number[][] = [
  [50, 57, 60, 64, 65],
  [46, 53, 57, 62, 65],
  [53, 60, 64, 69],
  [48, 55, 62, 64, 67],
];

const PLUCK_SCALE = [62, 65, 67, 69, 72, 74, 77];

function AmbientMusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.55);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const timersRef = useRef<number[]>([]);
  const chordIndexRef = useRef(0);
  const playingRef = useRef(false);
  const volumeRef = useRef(0.55);
  const pluckCounterRef = useRef(0);
  const initializedRef = useRef(false);

  const stopSynth = useCallback(() => {
    playingRef.current = false;
    timersRef.current.forEach((id) => window.clearInterval(id));
    timersRef.current = [];

    const ctx = ctxRef.current;
    ctxRef.current = null;
    masterRef.current = null;
    if (ctx) {
      ctx.close().catch(() => {
        /* ignore */
      });
    }
    setPlaying(false);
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
    master.gain.value = volumeRef.current * 0.9;
    masterRef.current = master;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 20;
    comp.ratio.value = 4;
    comp.attack.value = 0.02;
    comp.release.value = 0.3;
    master.connect(comp);
    comp.connect(ctx.destination);

    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.value = 1800;
    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(master);

    const padGain = ctx.createGain();
    padGain.gain.value = 0.9;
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
        filter.frequency.value = 820;
        filter.Q.value = 0.6;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.038, now + 2.4);
        g.gain.setValueAtTime(0.038, now + dur - 2.6);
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
      sg.gain.exponentialRampToValueAtTime(0.05, now + 1.8);
      sg.gain.setValueAtTime(0.05, now + dur - 2.2);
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

      const midi =
        PLUCK_SCALE[Math.floor(Math.random() * PLUCK_SCALE.length)];
      const freq = midiToFreq(midi);
      const now = ctx.currentTime + 0.02;

      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = freq;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.045, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

      o.connect(g);
      g.connect(delay);
      g.connect(master);
      o.start(now);
      o.stop(now + 2.3);
    }, 1400);
    timersRef.current.push(pluckTimer);

    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const nf = ctx.createBiquadFilter();
    nf.type = "lowpass";
    nf.frequency.value = 500;

    const ng = ctx.createGain();
    ng.gain.value = 0.012;

    noise.connect(nf);
    nf.connect(ng);
    ng.connect(master);
    noise.start();

    playingRef.current = true;
    setPlaying(true);

    // Try to start immediately; if blocked, resume on first gesture.
    const tryResume = () => {
      if (!ctxRef.current) return;
      if (ctxRef.current.state === "suspended") {
        ctxRef.current.resume().catch(() => {
          /* ignore */
        });
      }
    };

    tryResume();
    if (ctx.state !== "running") {
      const events: Array<keyof WindowEventMap> = [
        "pointerdown",
        "touchstart",
        "keydown",
        "scroll",
        "click",
      ];
      const onGesture = () => {
        tryResume();
        events.forEach((ev) =>
          window.removeEventListener(ev, onGesture)
        );
      };
      events.forEach((ev) =>
        window.addEventListener(ev, onGesture, { passive: true })
      );
    }
  }, []);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    try {
      const savedVol = Number(window.localStorage.getItem(LS_VOL));
      if (Number.isFinite(savedVol) && savedVol >= 0 && savedVol <= 1) {
        volumeRef.current = savedVol;
        setVolume(savedVol);
      }
    } catch {
      /* ignore */
    }

    // Attempt autoplay directly on mount
    startSynth();

    return () => {
      stopSynth();
    };
  }, [startSynth, stopSynth]);

  useEffect(() => {
    volumeRef.current = volume;
    if (masterRef.current && ctxRef.current) {
      const target = volume * 0.9;
      masterRef.current.gain.setTargetAtTime(
        target,
        ctxRef.current.currentTime,
        0.15
      );
    }
    try {
      window.localStorage.setItem(LS_VOL, String(volume));
    } catch {
      /* ignore */
    }
  }, [volume]);

  const toggleVolume = () => {
    if (volume > 0) {
      volumeRef.current = 0;
      setVolume(0);
    } else {
      volumeRef.current = 0.55;
      setVolume(0.55);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3">
      <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#10131C]/90 px-3 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
            <Music2 className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              Sungit Ambient
            </p>
            <p className="truncate text-[11px] text-[#9AA3B2]">
              {playing ? "Now playing · Live synth" : "Loading audio…"}
            </p>
          </div>

          <div className="flex h-6 items-end gap-[3px]" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="eq-bar w-[3px] rounded-full bg-gradient-to-t from-[#FF5F21] to-[#7CC2D8]"
                style={{
                  height: `${10 + (i % 3) * 4}px`,
                  animationDelay: `${i * 140}ms`,
                  animationDuration: `${760 + i * 90}ms`,
                  animationPlayState: playing ? "running" : "paused",
                  opacity: playing ? 1 : 0.4,
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={toggleVolume}
            aria-label={volume > 0 ? "Mute music" : "Unmute music"}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#9AA3B2] transition hover:border-[#539DB6]/40 hover:text-white"
          >
            {volume > 0 ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Music volume"
            className="h-1.5 w-full cursor-pointer accent-[#FF5F21]"
          />
        </div>

        <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-white/10">
          <div
            className={`music-scan h-full w-1/3 rounded-full bg-gradient-to-r from-[#FF5F21] via-[#FF8A4C] to-[#539DB6] ${
              playing ? "" : "opacity-40"
            }`}
          />
        </div>
      </div>
    </div>
  );
}

export function SiteAmbientPlayer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <AmbientMusicPlayer />;
}
