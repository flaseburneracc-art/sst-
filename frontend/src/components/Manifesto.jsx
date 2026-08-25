import { motion } from "framer-motion";
import { useSettings } from "@/context/SettingsContext";

const BG = "https://images.pexels.com/photos/591463/pexels-photo-591463.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

const CHAPTERS = [
  { t: "m1_t", d: "m1_d" },
  { t: "m2_t", d: "m2_d" },
  { t: "m3_t", d: "m3_d" },
  { t: "m4_t", d: "m4_d" },
];

export default function Manifesto() {
  const { t } = useSettings();
  return (
    <section id="manifesto" className="relative py-28 md:py-36 overflow-hidden" data-testid="manifesto-section">
      <img src={BG} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover opacity-[0.07] dark:opacity-[0.12]" />
      <div className="relative w-[min(1180px,94vw)] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-primary">{t("manifesto_kicker")}</p>
          <h2 className="font-display font-black tracking-tighter text-4xl sm:text-5xl lg:text-6xl mt-4">{t("manifesto_title")}</h2>
        </motion.div>

        <div className="mt-20">
          {CHAPTERS.map((c, i) => (
            <motion.div
              key={c.t}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="grid md:grid-cols-[140px_1fr_1.2fr] gap-6 md:gap-12 items-baseline py-12 border-t border-black/10 dark:border-white/10"
              data-testid={`manifesto-chapter-${i + 1}`}
            >
              <span className="font-display font-black text-6xl md:text-7xl text-outline leading-none">
                0{i + 1}
              </span>
              <h3 className="font-display font-extrabold text-2xl md:text-3xl tracking-tight">{t(c.t)}</h3>
              <p className="text-muted-foreground font-medium leading-relaxed md:text-lg">{t(c.d)}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          id="source"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8 }}
          className="mt-20 glass rounded-[2.5rem] p-10 md:p-16 grid sm:grid-cols-3 gap-10"
          data-testid="source-band"
        >
          <p className="sm:col-span-3 text-[11px] font-extrabold uppercase tracking-[0.3em] text-secondary">{t("source_kicker")}</p>
          {["source_stat1", "source_stat2", "source_stat3"].map((k, i) => (
            <div key={k}>
              <p className="font-display font-black text-5xl md:text-6xl text-gradient-cold leading-none">
                {["400m", "7.4", "0"][i]}
              </p>
              <p className="mt-3 text-sm font-bold uppercase tracking-widest text-muted-foreground">{t(k)}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
