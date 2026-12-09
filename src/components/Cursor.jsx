import React, { useEffect, useRef } from "react";

// Custom cursor for mouse/trackpad users: a dot that tracks exactly and a
// ring that trails it. Over links and buttons the ring grows; elements with
// data-cursor="Label" show that label inside it. Touch screens keep the
// native behaviour.
export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return undefined;
    document.documentElement.classList.add("has-cursor");

    let x = -100, y = -100, rx = -100, ry = -100;
    let raf = 0;
    let shown = false;

    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      if (!shown) {
        rx = x; ry = y; shown = true;
        ring.current.classList.add("is-on");
        dot.current.classList.add("is-on");
      }
      const t = e.target instanceof Element ? e.target.closest("a, button, [data-cursor], input, textarea, select, label") : null;
      const text = t && t.getAttribute("data-cursor");
      const field = t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      ring.current.classList.toggle("is-hover", !!t && !field);
      ring.current.classList.toggle("is-label", !!text);
      ring.current.classList.toggle("is-field", !!field);
      label.current.textContent = text || "";
    };
    const down = () => ring.current.classList.add("is-down");
    const up = () => ring.current.classList.remove("is-down");
    const leave = () => {
      shown = false;
      ring.current.classList.remove("is-on");
      dot.current.classList.remove("is-on");
    };

    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div className="cursor" aria-hidden="true">
      <div ref={ring} className="cursor-ring"><span ref={label} /></div>
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
