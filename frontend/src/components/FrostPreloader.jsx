import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function FrostPreloader() {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem("omr_frosted");
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!show) return undefined;
    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem("omr_frosted", "1");
      } catch {
        // private mode — preloader simply won't persist
      }
      window.dispatchEvent(new Event("omr:frost"));
      setShow(false);
    }, 2400);
    return () => clearTimeout(timer);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          data-testid="frost-preloader"
          className="fixed inset-0 z-[100] bg-[#0A1118] grid place-items-center overflow-hidden"
          exit={{ y: "-100%", transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }}
        >
          <motion.div
            aria-hidden
            className="absolute inset-0 opacity-30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            transition={{ duration: 1.4 }}
            style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(0,229,255,0.25), transparent 60%), radial-gradient(ellipse at 75% 80%, rgba(255,59,48,0.12), transparent 55%)" }}
          />
          <motion.div
            aria-hidden
            className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-cyan-200/70 to-transparent origin-top"
            initial={{ scaleY: 0, rotate: 4 }}
            animate={{ scaleY: 1, rotate: 4 }}
            transition={{ duration: 0.5, delay: 1.15, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 1.18, filter: "blur(14px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)", x: [0, 0, -4, 4, -2, 0] }}
            transition={{
              duration: 1.1,
              ease: [0.16, 1, 0.3, 1],
              x: { delay: 1.15, duration: 0.45 },
            }}
            className="relative font-display font-black tracking-tighter leading-none text-[26vw] md:text-[18vw] text-transparent bg-clip-text bg-gradient-to-b from-[#E8FBFF] via-[#00E5FF] to-[#0055FF] select-none"
          >
            omr.
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.6 }}
            className="absolute bottom-16 text-[11px] font-extrabold uppercase tracking-[0.4em] text-cyan-100/60"
          >
            cold by nature
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
