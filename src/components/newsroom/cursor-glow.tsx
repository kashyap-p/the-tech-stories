"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

/**
 * A subtle warm-amber light that trails the cursor across the page
 * background. Sits behind all content (z-0, pointer-events-none) and is
 * disabled for users with reduced-motion preference or on touch devices.
 */
export function CursorGlow() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = React.useState(false);

  const x = useMotionValue(-500);
  const y = useMotionValue(-500);

  // Springy primary blob.
  const sx = useSpring(x, { stiffness: 120, damping: 22, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 120, damping: 22, mass: 0.6 });
  // Slower trailing echo.
  const sx2 = useSpring(x, { stiffness: 40, damping: 30, mass: 1.2 });
  const sy2 = useSpring(y, { stiffness: 40, damping: 30, mass: 1.2 });

  React.useEffect(() => {
    if (reduce) return;
    // Enable on mount. On touch devices `mousemove` simply never fires, so the
    // glow stays off-screen (invisible) — no need to gate on pointer media.
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [reduce, x, y]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Primary amber glow */}
      <motion.div
        style={{ x: sx, y: sy }}
        className="absolute -left-52 -top-52 h-[26rem] w-[26rem] rounded-full"
      >
        <div
          className="h-full w-full rounded-full opacity-30 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, var(--color-amber-500) 0%, var(--color-amber-600) 40%, transparent 72%)",
          }}
        />
      </motion.div>

      {/* Slower trailing echo */}
      <motion.div
        style={{ x: sx2, y: sy2 }}
        className="absolute -left-36 -top-36 h-72 w-72 rounded-full"
      >
        <div
          className="h-full w-full rounded-full opacity-20 blur-2xl"
          style={{
            background:
              "radial-gradient(circle, var(--color-amber-400) 0%, transparent 70%)",
          }}
        />
      </motion.div>
    </div>
  );
}
