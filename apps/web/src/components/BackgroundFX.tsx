import { useEffect, useMemo, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
};

export function BackgroundFX() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particles = useMemo<Particle[]>(() => {
    const n = 70;
    const p: Particle[] = [];
    for (let i = 0; i < n; i++) {
      p.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 0.00018,
        vy: (Math.random() - 0.5) * 0.00014,
        a: 0.12 + Math.random() * 0.28
      });
    }
    return p;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    const loop = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // subtle vignette
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 0, w * 0.5, h * 0.5, Math.max(w, h));
      grad.addColorStop(0, "rgba(176,38,255,0.10)");
      grad.addColorStop(0.45, "rgba(38,246,255,0.04)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (const p of particles) {
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y + p.vy + 1) % 1;
        const x = p.x * w;
        const y = p.y * h;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, p.r * 14);
        glow.addColorStop(0, `rgba(176,38,255,${p.a})`);
        glow.addColorStop(0.5, `rgba(38,246,255,${p.a * 0.28})`);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, p.r * 14, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [particles]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 opacity-70">
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>
      <div className="absolute -inset-40 opacity-50 blur-3xl [background:radial-gradient(circle_at_20%_20%,rgba(176,38,255,0.22),transparent_55%),radial-gradient(circle_at_80%_70%,rgba(38,246,255,0.12),transparent_55%)]" />
    </div>
  );
}

