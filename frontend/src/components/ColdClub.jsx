import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Snowflake } from "lucide-react";
import { toast } from "sonner";
import { api, apiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useUi } from "@/context/UiContext";

export default function ColdClub() {
  const { user } = useAuth();
  const { t, fmtPrice, currency } = useSettings();
  const ui = useUi();
  const [loading, setLoading] = useState(false);

  const subscribe = async () => {
    if (!user) {
      toast(t("signin_to_checkout"));
      ui.setAuthOpen(true);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/subscriptions/checkout", {
        plan: "cold_club_monthly",
        origin_url: window.location.origin,
      });
      window.location.href = data.checkout_url;
    } catch (e) {
      toast.error(apiError(e));
      setLoading(false);
    }
  };

  return (
    <section id="club" className="relative py-14 md:py-24" data-testid="cold-club-section">
      <div className="w-[min(1180px,94vw)] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="glass rounded-[3rem] p-10 md:p-20 grid lg:grid-cols-[1.3fr_1fr] gap-12 items-center overflow-hidden relative shadow-2xl shadow-black/10"
        >
          <div aria-hidden className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-secondary inline-flex items-center gap-2">
              <Snowflake size={13} /> {t("club_kicker")}
            </p>
            <h2 className="font-display font-black tracking-tighter text-4xl sm:text-5xl lg:text-6xl mt-4 leading-[0.95]">
              {t("club_title")}
            </h2>
            <p className="mt-5 text-muted-foreground font-medium md:text-lg max-w-lg">{t("club_sub")}</p>
            <ul className="mt-8 grid sm:grid-cols-2 gap-x-8 gap-y-4">
              {["club_perk1", "club_perk2", "club_perk3", "club_perk4"].map((k) => (
                <li key={k} className="flex items-center gap-3 font-bold text-sm">
                  <span className="h-6 w-6 rounded-full bg-primary/15 text-primary grid place-items-center shrink-0">
                    <Check size={13} strokeWidth={3} />
                  </span>
                  {t(k)}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="glass-strong rounded-[2.5rem] p-10 text-center rotate-1 shadow-2xl">
              <p className="font-display font-black text-7xl md:text-8xl tracking-tighter leading-none">
                <span className="text-gradient-cold">{fmtPrice(19)}</span>
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">{t("per_month")}</p>
              {currency !== "USD" && (
                <p className="mt-1 text-[10px] font-bold text-muted-foreground">{t("billed_note")}</p>
              )}
              <button
                data-testid="club-subscribe-button"
                onClick={subscribe}
                disabled={loading}
                className="mt-8 w-full h-14 rounded-full bg-secondary text-secondary-foreground font-extrabold inline-flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-transform duration-300 shadow-xl shadow-secondary/30 disabled:opacity-60"
              >
                <Snowflake size={16} /> {loading ? "…" : t("club_cta")}
              </button>
              <p className="mt-4 text-[11px] text-muted-foreground font-semibold">{t("checkout_hint")}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
