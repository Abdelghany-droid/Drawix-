import { useEffect, useMemo, useRef, useState } from "react";
import Matter from "matter-js";
import type { Artwork } from "../api/artworks";

export type WallCardPose = {
  id: string;
  x: number;
  y: number;
  angle: number;
  w: number;
  h: number;
};

type Options = {
  width: number;
  height: number;
  cardWidth: number;
  cardHeight: number;
};

/** Grid + jitter: guaranteed non-overlapping starts before physics settles. */
function gridSpawnPosition(
  index: number,
  w: number,
  h: number,
  cardW: number,
  cardH: number
): { x: number; y: number } {
  const gap = 18;
  const innerW = Math.max(cardW + gap, w - gap * 2);
  const cols = Math.max(1, Math.floor(innerW / (cardW + gap)));
  const col = index % cols;
  const row = Math.floor(index / cols);
  const rowH = cardH + gap;

  let x = gap + cardW / 2 + col * (cardW + gap);
  let y = gap + cardH / 2 + row * rowH;

  const jx = ((index * 17) % 9) - 4;
  const jy = ((index * 31) % 9) - 4;
  x += jx;
  y += jy;

  const padX = cardW / 2 + 12;
  const padY = cardH / 2 + 12;
  x = Math.max(padX, Math.min(w - padX, x));
  y = Math.max(padY, Math.min(h - padY, y));
  return { x, y };
}

export function useArtWallPhysics(artworks: Artwork[], opts: Options) {
  const engineRef = useRef<Matter.Engine | null>(null);
  const bodiesRef = useRef(new Map<string, Matter.Body>());
  const wallsRef = useRef<Matter.Body[]>([]);
  const [poses, setPoses] = useState<Record<string, WallCardPose>>({});

  const ids = useMemo(() => artworks.map((a) => a.id), [artworks]);

  useEffect(() => {
    const engine = (engineRef.current ??= Matter.Engine.create());
    engine.gravity.x = 0;
    engine.gravity.y = 0;

    const world = engine.world;

    for (const w of wallsRef.current) Matter.World.remove(world, w);
    const pad = 36;
    const thick = 220;
    const left = Matter.Bodies.rectangle(-thick / 2 + pad, opts.height / 2, thick, opts.height + thick * 2, {
      isStatic: true
    });
    const right = Matter.Bodies.rectangle(opts.width + thick / 2 - pad, opts.height / 2, thick, opts.height + thick * 2, {
      isStatic: true
    });
    const top = Matter.Bodies.rectangle(opts.width / 2, -thick / 2 + pad, opts.width + thick * 2, thick, {
      isStatic: true
    });
    const bottom = Matter.Bodies.rectangle(opts.width / 2, opts.height + thick / 2 - pad, opts.width + thick * 2, thick, {
      isStatic: true
    });
    wallsRef.current = [left, right, top, bottom];
    Matter.World.add(world, wallsRef.current);

    const bodies = bodiesRef.current;
    const padX = opts.cardWidth / 2 + 16;
    const padY = opts.cardHeight / 2 + 16;
    for (const b of bodies.values()) {
      const x = Math.max(padX, Math.min(opts.width - padX, b.position.x));
      const y = Math.max(padY, Math.min(opts.height - padY, b.position.y));
      Matter.Body.setPosition(b, { x, y });
    }
  }, [opts.width, opts.height, opts.cardWidth, opts.cardHeight]);

  useEffect(() => {
    const engine = (engineRef.current ??= Matter.Engine.create());
    const world = engine.world;
    const bodies = bodiesRef.current;

    for (const [id, body] of bodies) {
      if (!ids.includes(id)) {
        Matter.World.remove(world, body);
        bodies.delete(id);
      }
    }

    const sorted = [...artworks].sort((a, b) => a.createdAt - b.createdAt);

    for (const a of artworks) {
      if (bodies.has(a.id)) continue;

      const index = Math.max(0, sorted.findIndex((x) => x.id === a.id));
      const { x, y } = gridSpawnPosition(index, opts.width, opts.height, opts.cardWidth, opts.cardHeight);

      const body = Matter.Bodies.rectangle(x, y, opts.cardWidth, opts.cardHeight, {
        restitution: 0.88,
        friction: 0.05,
        frictionAir: 0.07,
        inertia: Infinity,
        sleepThreshold: Infinity
      });

      Matter.Body.setAngle(body, ((index % 7) - 3) * 0.04);
      Matter.Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 1.2,
        y: (Math.random() - 0.5) * 1.2
      });
      bodies.set(a.id, body);
      Matter.World.add(world, body);
    }
  }, [artworks, ids, opts.cardHeight, opts.cardWidth, opts.height, opts.width]);

  useEffect(() => {
    const engine = (engineRef.current ??= Matter.Engine.create());
    let raf = 0;
    let frame = 0;
    const bodies = bodiesRef.current;

    const tick = () => {
      frame++;

      const bodyList = [...bodies.values()];
      const minSep = Math.max(opts.cardWidth, opts.cardHeight) * 1.08;
      const minSepSq = minSep * minSep;

      if (bodyList.length <= 90) {
        for (let i = 0; i < bodyList.length; i++) {
          for (let j = i + 1; j < bodyList.length; j++) {
            const A = bodyList[i];
            const B = bodyList[j];
            const dx = B.position.x - A.position.x;
            const dy = B.position.y - A.position.y;
            const d2 = dx * dx + dy * dy + 1;
            if (d2 > minSepSq) continue;
            const d = Math.sqrt(d2);
            const nx = dx / d;
            const ny = dy / d;
            const push = 0.00028 * (minSep - d);
            Matter.Body.applyForce(A, A.position, { x: -nx * push, y: -ny * push });
            Matter.Body.applyForce(B, B.position, { x: nx * push, y: ny * push });
          }
        }
      }

      for (const b of bodies.values()) {
        const t = performance.now() * 0.001;
        const fx = Math.sin(t * 0.55 + b.position.y * 0.008) * 0.00038;
        const fy = Math.cos(t * 0.5 + b.position.x * 0.008) * 0.00032;
        Matter.Body.applyForce(b, b.position, { x: fx, y: fy });
      }

      Matter.Engine.update(engine, 1000 / 60);

      if (frame % 2 === 0) {
        const next: Record<string, WallCardPose> = {};
        for (const [id, b] of bodies) {
          next[id] = {
            id,
            x: b.position.x,
            y: b.position.y,
            angle: b.angle,
            w: opts.cardWidth,
            h: opts.cardHeight
          };
        }
        setPoses(next);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [opts.cardHeight, opts.cardWidth, opts.height, opts.width]);

  useEffect(() => {
    return () => {
      const engine = engineRef.current;
      if (!engine) return;
      Matter.World.clear(engine.world, false);
      Matter.Engine.clear(engine);
      engineRef.current = null;
      bodiesRef.current.clear();
      wallsRef.current = [];
    };
  }, []);

  return poses;
}
