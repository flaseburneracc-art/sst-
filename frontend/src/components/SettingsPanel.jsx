import { Sun, Moon, Check, Loader2, Type, Activity, Bell, Globe } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useSettings } from "@/context/SettingsContext";
import { useUi } from "@/context/UiContext";
import { LANGS, CURRENCIES, REGIONS } from "@/lib/strings";

function OptionButton({ active, onClick, children, testId }) {
  return (
    <button
      data-testid={testId}
      onClick={onClick}
      className={`h-11 px-4 rounded-full text-sm font-extrabold inline-flex items-center gap-2 transition-all duration-300 ${
        active
          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
          : "glass hover:bg-black/5 dark:hover:bg-white/10"
      }`}
    >
      {children}
      {active && <Check size={14} strokeWidth={3} />}
    </button>
  );
}

export default function SettingsPanel() {
  const { theme, setTheme, lang, setLang, textSize, setTextSize, reducedMotion, setReducedMotion, currency, setCurrency, notify, setNotify, region, setRegion, notifyOrders, setNotifyOrders, notifyPromos, setNotifyPromos, notifyNewsletter, setNotifyNewsletter, t, translating } = useSettings();
  const ui = useUi();

  return (
    <Sheet open={ui.settingsOpen} onOpenChange={ui.setSettingsOpen}>
      <SheetContent side="left" className="glass-strong w-full sm:max-w-md border-r-0 h-full max-h-screen overflow-y-auto" data-testid="settings-panel">
        <SheetHeader>
          <SheetTitle className="font-display font-black text-3xl tracking-tighter">{t("settings_title")}</SheetTitle>
        </SheetHeader>

        <div className="mt-10 space-y-10">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-muted-foreground mb-4">{t("appearance")}</p>
            <div className="flex gap-3">
              <OptionButton testId="theme-dark-button" active={theme === "dark"} onClick={() => setTheme("dark")}>
                <Moon size={15} /> {t("dark")}
              </OptionButton>
              <OptionButton testId="theme-light-button" active={theme === "light"} onClick={() => setTheme("light")}>
                <Sun size={15} /> {t("light")}
              </OptionButton>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-muted-foreground mb-4 flex items-center gap-2">
              {t("language")}
              {translating && (
                <span className="inline-flex items-center gap-1.5 text-primary normal-case tracking-normal" data-testid="translating-indicator">
                  <Loader2 size={13} className="animate-spin" /> {t("translating")}
                </span>
              )}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {LANGS.map((l) => (
                <OptionButton
                  key={l.code}
                  testId={`lang-${l.code.toLowerCase()}-button`}
                  active={lang === l.code}
                  onClick={() => setLang(l.code)}
                >
                  {l.label}
                </OptionButton>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-muted-foreground mb-4">{t("currency")}</p>
            <div className="flex flex-wrap gap-2.5">
              {CURRENCIES.map((c) => (
                <OptionButton
                  key={c}
                  testId={`currency-${c.toLowerCase()}-button`}
                  active={currency === c}
                  onClick={() => setCurrency(c)}
                >
                  {c}
                </OptionButton>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-muted-foreground mb-4 flex items-center gap-2">
              <Globe size={14} /> {t("region")}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {REGIONS.map((r) => (
                <OptionButton
                  key={r}
                  testId={`region-${r.toLowerCase().replace(/\s+/g, "-")}-button`}
                  active={region === r}
                  onClick={() => setRegion(r)}
                >
                  {r}
                </OptionButton>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-muted-foreground mb-4 flex items-center gap-2">
              <Bell size={14} /> {t("notifications")}
            </p>
            <div className="flex gap-3 mb-4">
              <OptionButton testId="notify-on-button" active={notify} onClick={() => setNotify(true)}>
                {t("notify_on")}
              </OptionButton>
              <OptionButton testId="notify-off-button" active={!notify} onClick={() => setNotify(false)}>
                {t("notify_off")}
              </OptionButton>
            </div>
            {notify && (
              <div className="flex flex-wrap gap-2.5 pl-1" data-testid="notify-suboptions">
                <OptionButton testId="notify-orders-button" active={notifyOrders} onClick={() => setNotifyOrders(!notifyOrders)}>
                  {t("notify_orders")}
                </OptionButton>
                <OptionButton testId="notify-promos-button" active={notifyPromos} onClick={() => setNotifyPromos(!notifyPromos)}>
                  {t("notify_promos")}
                </OptionButton>
                <OptionButton testId="notify-newsletter-button" active={notifyNewsletter} onClick={() => setNotifyNewsletter(!notifyNewsletter)}>
                  {t("notify_newsletter")}
                </OptionButton>
              </div>
            )}
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-muted-foreground mb-4 flex items-center gap-2">
              <Type size={14} /> {t("text_size")}
            </p>
            <div className="flex gap-3">
              <OptionButton testId="textsize-normal-button" active={textSize === "normal"} onClick={() => setTextSize("normal")}>
                {t("normal")}
              </OptionButton>
              <OptionButton testId="textsize-large-button" active={textSize === "large"} onClick={() => setTextSize("large")}>
                {t("large")}
              </OptionButton>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-muted-foreground mb-4 flex items-center gap-2">
              <Activity size={14} /> {t("motion")}
            </p>
            <div className="flex gap-3">
              <OptionButton testId="motion-full-button" active={!reducedMotion} onClick={() => setReducedMotion(false)}>
                {t("motion_full")}
              </OptionButton>
              <OptionButton testId="motion-reduced-button" active={reducedMotion} onClick={() => setReducedMotion(true)}>
                {t("motion_reduced")}
              </OptionButton>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
