import { useEffect, useMemo, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Droplets } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

const HERO_IMG = "https://images.unsplash.com/photo-1637905351378-67232a5f0c9b?crop=entropy&cs=srgb&fm=jpg&q=85";
const GLACIER_BG = "https://images.unsplash.com/photo-1521024221340-efe7d7fa239b?crop=entropy&cs=srgb&fm=jpg&q=85";

function introDone() {
  try {
    return !!sessionStorage.getItem("omr_frosted");
  } catch {
    return true;
  }
}

function Masked({ children, delay = 0, className = "", go = true }) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: "112%" }}
        animate={go ? { y: 0 } : { y: "112%" }}
        transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export default function Hero() {
  const { t } = useSettings();
  const [go, setGo] = useState(introDone);
  useEffect(() => {
    const handler = () => setGo(true);
    window.addEventListener("omr:frost", handler);
    return () => window.removeEventListener("omr:frost", handler);
  }, []);
  const { scrollY } = useScroll();
  const bottleY = useTransform(scrollY, [0, 800], [0, 170]);
  const bottleR = useTransform(scrollY, [0, 800], [0, 9]);
  const bgY = useTransform(scrollY, [0, 800], [0, -80]);

  const bubbles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        left: `${(i * 61) % 100}%`,
        size: 6 + ((i * 13) % 22),
        duration: 9 + ((i * 7) % 12),
        delay: (i * 1.7) % 10,
      })),
    []
  );

  return (
    <section id="top" className="relative min-h-[108vh] overflow-hidden" data-testid="hero-section">
      <motion.div style={{ y: bgY }} className="absolute inset-0 -z-10">
        <img src={GLACIER_BG} alt="" className="w-full h-full object-cover opacity-25 dark:opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/40 to-background" />
      </motion.div>

      <motion.div
        aria-hidden
        animate={{ x: [0, 70, 0], y: [0, 50, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 -left-32 w-[34rem] h-[34rem] rounded-full bg-primary/30 blur-3xl -z-10"
      />
      <motion.div
        aria-hidden
        animate={{ x: [0, -60, 0], y: [0, 80, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/3 -right-40 w-[38rem] h-[38rem] rounded-full bg-secondary/20 blur-3xl -z-10"
      />

      {bubbles.map((b, i) => (
        <span
          key={i}
          aria-hidden
          className="bubble"
          style={{ left: b.left, width: b.size, height: b.size, animationDuration: `${b.duration}s`, animationDelay: `${b.delay}s` }}
        />
      ))}

      <div className="w-[min(1180px,94vw)] mx-auto pt-40 md:pt-48 grid lg:grid-cols-[1.2fr_1fr] gap-16 items-center">
        <div>
          <Masked delay={0.1} go={go}>
            <span className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.25em] text-primary">
              <Droplets size={13} /> {t("hero_kicker")}
            </span>
          </Masked>
          <h1 className="font-display font-black tracking-tighter leading-[0.92] mt-8 text-[clamp(3.6rem,10vw,8.5rem)]">
            <Masked delay={0.2} go={go}>{t("hero_l1")}</Masked>
            <Masked delay={0.32} go={go}>{t("hero_l2")}</Masked>
            <Masked delay={0.44} go={go}>
              <span className="text-gradient-cold">{t("hero_l3")}</span>
            </Masked>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={go ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.9, delay: 0.7 }}
            className="mt-8 max-w-xl text-base md:text-lg text-muted-foreground font-medium leading-relaxed"
            data-testid="hero-subtitle"
          >
            {t("hero_sub")}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={go ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.9, delay: 0.85 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <a
              data-testid="hero-shop-cta"
              href="#shop"
              className="group h-14 px-8 rounded-full bg-primary text-primary-foreground font-extrabold inline-flex items-center gap-3 hover:scale-105 active:scale-95 transition-transform duration-300 shadow-xl shadow-primary/30"
            >
              {t("hero_cta1")}
              <ArrowDown size={17} className="group-hover:translate-y-1 transition-transform duration-300" />
            </a>
            <a
              data-testid="hero-manifesto-cta"
              href="#manifesto"
              className="h-14 px-8 rounded-full glass font-extrabold inline-flex items-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300"
            >
              {t("hero_cta2")}
            </a>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={go ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 1, delay: 1.05 }}
            className="mt-14 flex flex-wrap gap-x-10 gap-y-3 text-xs font-bold uppercase tracking-widest text-muted-foreground"
          >
            <span data-testid="hero-stat-1">{t("stat1")}</span>
            <span data-testid="hero-stat-2">{t("stat2")}</span>
            <span data-testid="hero-stat-3">{t("stat3")}</span>
          </motion.div>
        </div>

        <motion.div style={{ y: bottleY, rotate: bottleR }} className="relative hidden lg:block">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 60 }}
            animate={go ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.9, y: 60 }}
            transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              animate={{ y: [0, -18, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative"
            >
              <div className="absolute inset-0 rounded-[3rem] bg-primary/30 blur-3xl scale-90 shimmer-slow" />
              <div className="relative glass rounded-[3rem] p-3 rotate-2">
                <img
                  src={HERO_IMG}
                  alt="omr mineral water bottle with splash"
                  data-testid="hero-bottle-image"
                  className="rounded-[2.6rem] w-full aspect-[4/5] object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 glass-strong rounded-3xl px-6 py-4 -rotate-3 shadow-2xl">
                <p className="font-display font-black text-2xl leading-none">2°C</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-1">{t("stat2")}</p>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
