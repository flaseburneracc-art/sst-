import { Droplet } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

export default function Marquee() {
  const { t } = useSettings();
  const items = Array.from({ length: 6 });
  return (
    <div className="overflow-hidden py-12 border-y border-black/5 dark:border-white/10 select-none" data-testid="editorial-marquee" aria-hidden>
      <div className="marquee-track">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center shrink-0">
            {items.map((_, i) => (
              <span key={i} className="flex items-center gap-10 pr-10 font-display font-black uppercase tracking-tighter text-6xl md:text-8xl whitespace-nowrap">
                <span className="text-outline">{t("marquee_text")}</span>
                <Droplet className="text-primary shrink-0" size={44} strokeWidth={2.5} />
                <span className="text-gradient-cold">omr</span>
                <Droplet className="text-secondary shrink-0" size={44} strokeWidth={2.5} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
