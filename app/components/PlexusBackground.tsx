"use client";

import { useEffect, useRef } from "react";

type Point = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  accent: boolean;
};

type Cfg = { brightness: number; speed: number };

const LS_KEY = "sungit_plexus_cfg";
const EVT = "sungit-plexus-update";
const DEFAULT_CFG: Cfg = { brightness: 1.6, speed: 1.0 };

function clampCfg(cfg: Partial<Cfg>): Cfg {
  const b = Number(cfg?.brightness);
  const s = Number(cfg?.speed);
  return {
    brightness: Number.isFinite(b) ? Math.min(2.5, Math.max(0.5, b)) : DEFAULT_CFG.brightness,
    speed: Number.isFinite(s) ? Math.min(3, Math.max(0.25, s)) : DEFAULT_CFG.speed,
  };
}

export function PlexusBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cfgRef = useRef<Cfg>(DEFAULT_CFG);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 1) instant preview mula sa localStorage kung mayroon
    try {
      const raw = window.localStorage.getItem(LS_KEY);
      if (raw) cfgRef.current = clampCfg(JSON.parse(raw));
    } catch {
      // ignore
    }

    // 2) sync sa saved config sa Blob
    fetch("/api/plexus", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          cfgRef.current = clampCfg(data);
          try {
            window.localStorage.setItem(LS_KEY, JSON.stringify(cfgRef.current));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {});

    // 3) live update mula sa /tools page
    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent<Cfg>).detail;
      if (detail) cfgRef.current = clampCfg(detail);
    };
    window.addEventListener(EVT, onUpdate);

    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let points: Point[] = [];

    const linkDist = 150;
    const linkDistSq = linkDist * linkDist;

    function resize() {
      if (!canvas || !ctx) return;
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const density = Math.min(96, Math.max(50, Math.floor((width * height) / 15000)));

      points = Array.from({ length: density }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.3 + 1.05,
        accent: i % 6 === 0,
      }));
    }

    function step() {
      if (!ctx) return;
      const { brightness, speed } = cfgRef.current;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        p.x += p.vx * speed;
        p.y += p.vy * speed;

        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;
        if (p.y < -12) p.y = height + 12;
        if (p.y > height + 12) p.y = -12;
      }

      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < linkDistSq) {
            const strength = 1 - distSq / linkDistSq;
            const warm = a.accent || b.accent;
            const base = warm ? 0.34 : 0.28;
            const alpha = Math.min(0.85, strength * base * brightness);
            const rgb = warm ? "255, 112, 54" : "102, 190, 220";
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = warm ? 0.9 : 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        if (p.accent) {
          ctx.shadowColor = "rgba(255, 95, 33, 0.85)";
          ctx.shadowBlur = 10;
          ctx.fillStyle = `rgba(255, 138, 76, ${Math.min(1, 0.9 * brightness).toFixed(3)})`;
        } else {
          ctx.shadowColor = "rgba(124, 194, 216, 0.7)";
          ctx.shadowBlur = 6;
          ctx.fillStyle = `rgba(150, 214, 236, ${Math.min(1, 0.75 * brightness).toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      animationFrameId = requestAnimationFrame(step);
    }

    resize();
    step();

    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener(EVT, onUpdate);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-95"
    />
  );
}
