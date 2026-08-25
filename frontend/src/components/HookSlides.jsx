import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

const SLIDES = [
  {
    n: "820",
    unit: "mg/L",
    t: "hook1_t",
    d: "hook1_d",
    img: "https://images.pexels.com/photos/1582043/pexels-photo-1582043.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    flip: false,
  },
  {
    n: "400",
    unit: "m deep",
    t: "hook2_t",
    d: "hook2_d",
    img: "https://images.unsplash.com/photo-1521024221340-efe7d7fa239b?crop=entropy&cs=srgb&fm=jpg&q=85",
    flip: true,
  },
  {
    n: "0",
    unit: "added",
    t: "hook3_t",
    d: "hook3_d",
    img: "https://images.pexels.com/photos/591463/pexels-photo-591463.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    flip: false,
  },
];

export default function HookSlides() {
  const { t } = useSettings();
  return (
    <section id="story" className="relative" data-testid="hook-slides">
      {SLIDES.map((s, i) => (
        <div
          key={s.t}
          className={`min-h-[70vh] grid lg:grid-cols-2 items-center gap-10 lg:gap-20 py-20 md:py-28 w-[min(1180px,94vw)] mx-auto ${
            i > 0 ? "border-t border-black/5 dark:border-white/10" : ""
          }`}
        >
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className={s.flip ? "lg:order-2" : ""}
          >
            <p className="font-display font-black tracking-tighter leading-[0.85] text-[clamp(5rem,14vw,11rem)]">
              <span className="text-gradient-cold">{s.n}</span>
              <span className="text-2xl md:text-4xl align-top font-extrabold text-muted-foreground ml-2">{s.unit}</span>
            </p>
            <h3 className="font-display font-extrabold text-2xl md:text-4xl tracking-tight mt-6">{t(s.t)}</h3>
            <p className="mt-4 text-muted-foreground font-medium md:text-lg max-w-md leading-relaxed">{t(s.d)}</p>
            <a
              data-testid={`hook-cta-${i + 1}`}
              href="#shop"
              className="group mt-8 inline-flex h-13 px-7 py-3.5 rounded-full glass font-extrabold items-center gap-2 hover:bg-black/5 dark:hover:bg-white/10 hover:scale-105 active:scale-95 transition-transform duration-300"
            >
              {t("hook_cta")}
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-300" />
            </a>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className={`relative ${s.flip ? "lg:order-1" : ""}`}
          >
            <div className={`absolute inset-0 rounded-[3rem] blur-3xl scale-90 ${i % 2 ? "bg-secondary/20" : "bg-primary/25"}`} />
            <div className={`relative glass rounded-[3rem] p-3 ${s.flip ? "-rotate-2" : "rotate-2"}`}>
              <img
                src={s.img}
                alt={t(s.t)}
                loading="lazy"
                className="rounded-[2.6rem] w-full aspect-[5/4] object-cover"
              />
            </div>
          </motion.div>
        </div>
      ))}
    </section>
  );
}
