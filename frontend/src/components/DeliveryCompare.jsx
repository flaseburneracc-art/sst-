import { motion } from "framer-motion";
import { Truck, Thermometer, Recycle, BadgeDollarSign } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

export default function DeliveryCompare() {
  const { t } = useSettings();
  const rows = [
    { icon: Truck, label: t("del_r1"), us: t("del_r1_us"), them: t("del_r1_them"), id: "delivery" },
    { icon: Thermometer, label: t("del_r2"), us: t("del_r2_us"), them: t("del_r2_them"), id: "temperature" },
    { icon: Recycle, label: t("del_r3"), us: t("del_r3_us"), them: t("del_r3_them"), id: "packaging" },
    { icon: BadgeDollarSign, label: t("del_r4"), us: t("del_r4_us"), them: t("del_r4_them"), id: "charges" },
  ];

  return (
    <section id="delivery" className="relative py-20 md:py-28" data-testid="delivery-section">
      <div className="w-[min(1180px,94vw)] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-primary">{t("brand_kicker")}</p>
          <h2 className="font-display font-black tracking-tighter text-4xl sm:text-5xl lg:text-6xl mt-4 leading-[0.95]">
            {t("brand_t")}
          </h2>
          <p className="mt-5 text-muted-foreground font-medium md:text-lg">{t("brand_d")}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 glass rounded-[2.5rem] p-7 md:p-12 overflow-x-auto shadow-2xl shadow-black/10"
        >
          <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-secondary">{t("del_kicker")}</p>
          <h3 className="font-display font-black tracking-tighter text-3xl md:text-4xl mt-3">{t("del_t")}</h3>
          <p className="mt-3 text-muted-foreground font-medium max-w-xl">{t("del_d")}</p>

          <div className="mt-8 min-w-[560px]">
            <div className="grid grid-cols-[1.2fr_1fr_1fr] gap-4 pb-4 text-[11px] font-black uppercase tracking-widest">
              <span />
              <span className="font-display text-primary text-base tracking-tighter normal-case font-black">omr.</span>
              <span className="text-muted-foreground">{t("del_h_them")}</span>
            </div>
            {rows.map((r) => (
              <div
                key={r.id}
                data-testid={`delivery-row-${r.id}`}
                className="grid grid-cols-[1.2fr_1fr_1fr] gap-4 items-center py-4 border-t border-black/5 dark:border-white/10"
              >
                <span className="flex items-center gap-3 font-bold text-sm">
                  <span className="h-8 w-8 rounded-xl bg-primary/15 text-primary grid place-items-center shrink-0">
                    <r.icon size={15} />
                  </span>
                  {r.label}
                </span>
                <span className="font-extrabold text-sm text-primary">{r.us}</span>
                <span className="font-semibold text-sm text-muted-foreground">{r.them}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
