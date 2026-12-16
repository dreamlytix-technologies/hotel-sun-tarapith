"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { clock, istHour, sunAltitude } from "@/lib/sky";
import { drawTemple } from "./temple";
import { FRAG, VERT } from "./shader";

/** Approximate temple hours; published sources differ, so the page always says "about". */
const MOMENTS = [
  { hour: 5.5, label: "Opens", say: "The temple usually opens around 5:30 am" },
  { hour: 12, label: "Bhog", say: "Around midday the doors close for bhog" },
  { hour: 18.5, label: "Aarti", say: "Evening aarti is usually between 6 and 7:30 pm" },
  { hour: 22, label: "Closes", say: "The temple usually closes around 10 pm" },
];

export function SkyHero({ today, rise, set, children, panel }: {
  today: string; rise: number; set: number; children: ReactNode; panel: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const hourRef = useRef(4.6);
  const redraw = useRef<() => void>(() => {});
  const glide = useRef(0);
  const [hour, setHour] = useState(4.6);
  const [live, setLive] = useState(false);

  function show(h: number) {
    hourRef.current = h;
    setHour(h);
    redraw.current();
  }

  function glideTo(to: number, ms: number, done?: () => void) {
    cancelAnimationFrame(glide.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(to);
      done?.();
      return;
    }
    const from = hourRef.current, t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      show(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) glide.current = requestAnimationFrame(step);
      else done?.();
    };
    glide.current = requestAnimationFrame(step);
  }

  const goNow = (ms: number) => glideTo(istHour(), ms, () => setLive(true));

  useEffect(() => {
    const el = canvas.current!, gl = el.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return; // the CSS gradient behind the canvas stays visible

    const program = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      el.style.display = "none";
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(program, n);
    const loc = {
      res: u("uRes"), time: u("uTime"), alt: u("uAlt"), horizon: u("uHorizon"), tx: u("uTempleX"), th: u("uTempleH"), tara: u("uTara"), sun: u("uSun"),
    };
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const art = drawTemple();
    [art.paint, art.lamps].forEach((img, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(u(i ? "uLamps" : "uPaint"), i);
    });

    let box = { w: 1, h: 1, horizon: 0.3, left: 0, width: 1 };
    const measure = () => {
      if (!dial.current || !el.clientWidth) return; // page is being left or hidden
      const a = el.getBoundingClientRect(), b = dial.current.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 1.75);
      el.width = Math.round(a.width * dpr);
      el.height = Math.round(a.height * dpr);
      gl.viewport(0, 0, el.width, el.height);
      box = {
        w: a.width, h: a.height, left: b.left - a.left, width: b.width,
        horizon: 1 - (b.top + b.height / 2 - a.top) / a.height, // the dial is the waterline
      };
      draw(performance.now());
    };
    const draw = (t: number) => {
      const h = hourRef.current, alt = sunAltitude(today, h), skyH = 1 - box.horizon;
      const wide = box.w >= 900;
      gl.uniform2f(loc.res, el.width, el.height);
      gl.uniform1f(loc.time, (t / 1000) % 1000);
      gl.uniform1f(loc.alt, alt);
      gl.uniform1f(loc.horizon, box.horizon);
      // Evening sun goes down right behind the temple
      gl.uniform1f(loc.tx, (box.left + box.width * (wide ? 0.765 : 0.7)) / box.h);
      gl.uniform1f(loc.tara, wide ? 0.8 : 0.4);
      gl.uniform1f(loc.th, wide ? Math.min(skyH * 0.74, (box.w * 0.42) / box.h) : Math.min(skyH * 0.46, (box.w * 0.66) / box.h));
      // On phones the sun stays low, below the words
      const climb = wide || alt < 0 ? alt / 95 : 0.36 * (1 - Math.exp(-alt / 18));
      gl.uniform2f(loc.sun, (box.left + (box.width * h) / 24) / box.h, box.horizon + climb * skyH);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, visible = true;
    const loop = (t: number) => {
      draw(t);
      raf = visible && !still ? requestAnimationFrame(loop) : 0;
    };
    redraw.current = () => { if (still) draw(0); };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(dial.current!);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(el);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      redraw.current = () => {};
    };
  }, [today]);

  // On arrival the sun travels from before dawn to where it is right now.
  useEffect(() => {
    glide.current = requestAnimationFrame(() => goNow(2800));
    return () => cancelAnimationFrame(glide.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => show(istHour()), 30_000);
    return () => clearInterval(id);
  }, [live]);

  const near = MOMENTS.find((m) => Math.abs(m.hour - hour) < 0.6);
  const line = near?.say ?? (hour < rise ? `Sunrise today at ${clock(rise)}` : hour < set ? `Sunset today at ${clock(set)}` : `Sunset was at ${clock(set)}`);

  return (
    <section className="sky relative isolate flex min-h-[34rem] flex-col overflow-hidden text-white md:min-h-[min(41rem,88svh)]">
      <canvas ref={canvas} aria-hidden className="absolute inset-0 -z-10 h-full w-full" />
      <div className="wrap flex-1 pt-[5rem] pb-[min(24vw,7rem)] md:pt-24 md:pb-16">{children}</div>

      <div className="wrap">
        <div className="mb-1.5 text-[15px] leading-tight md:mb-3">
          <p className="w-fit max-w-[15rem] rounded-xl border border-white/20 bg-night/70 px-3.5 py-2.5 shadow-lg backdrop-blur-md md:max-w-none">
            <span className="inline-flex items-center gap-2">
              {live && <span className="h-2 w-2 rounded-full bg-sun shadow-[0_0_8px_#f3bd25]" aria-hidden />}
              <span className="display text-2xl tabular-nums">{clock(hour)}</span>
              <span className="text-white/85 max-md:hidden">in Tarapith</span>
              {live && <span className="rounded-full bg-white/15 px-2 py-0.5 text-[0.75rem] font-semibold uppercase tracking-wide text-sun">Live</span>}
            </span>
            <span className="mt-0.5 block text-white/90">{line}</span>
          </p>
        </div>
        <div ref={dial} className="relative">
          <input
            type="range" min={0} max={1439} step={1} value={Math.round(hour * 60) % 1440}
            aria-label="Time of day in the sky" aria-valuetext={clock(hour)}
            className="sun-dial"
            onChange={(e) => {
              cancelAnimationFrame(glide.current);
              setLive(false);
              show(Number(e.target.value) / 60);
            }}
          />
        </div>
        <div className="relative h-10">
          {MOMENTS.map((m) => {
            const isNear = Math.abs(m.hour - hour) < 0.6;
            return (
              <button
                key={m.label} type="button" style={{ left: `${(m.hour / 24) * 100}%` }}
                className={`absolute -translate-x-1/2 rounded-full px-2.5 py-1 text-[13px] font-semibold transition-all [text-shadow:0_1px_5px_rgb(4_12_34)] ${
                  isNear ? "bg-sun text-ink shadow-md [text-shadow:none]" : "text-white/90 hover:bg-white/15 hover:text-white"
                }`}
                onClick={() => { setLive(false); glideTo(m.hour, 1400); }}
              >
                {m.label}
              </button>
            );
          })}
          {!live && (
            <button
              type="button" onClick={() => goNow(1400)}
              className="absolute left-0 rounded-full border border-white/30 bg-night/50 px-2.5 py-1 text-[13px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              Now
            </button>
          )}
        </div>
      </div>
      <div className="wrap pt-2 pb-6 md:pb-9">{panel}</div>
    </section>
  );
}
