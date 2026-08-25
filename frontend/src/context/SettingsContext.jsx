import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { STRINGS, translateStrings } from "@/lib/strings";

const SettingsContext = createContext(null);

const RATES = { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.5 };
const SYMBOLS = { USD: "$", EUR: "€", GBP: "£", INR: "₹" };

export function SettingsProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("omr_theme") || "dark");
  const [lang, setLang] = useState(() => localStorage.getItem("omr_lang") || "en");
  const [textSize, setTextSize] = useState(() => localStorage.getItem("omr_text_size") || "normal");
  const [reducedMotion, setReducedMotion] = useState(() => localStorage.getItem("omr_reduced_motion") === "1");
  const [currency, setCurrency] = useState(() => localStorage.getItem("omr_currency") || "USD");
  const [notify, setNotify] = useState(() => localStorage.getItem("omr_notify") !== "0");
  const [region, setRegion] = useState(() => localStorage.getItem("omr_region") || "United States");
  const [notifyOrders, setNotifyOrders] = useState(() => localStorage.getItem("omr_notify_orders") !== "0");
  const [notifyPromos, setNotifyPromos] = useState(() => localStorage.getItem("omr_notify_promos") === "1");
  const [notifyNewsletter, setNotifyNewsletter] = useState(() => localStorage.getItem("omr_notify_newsletter") === "1");
  const [uiDict, setUiDict] = useState({});
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("omr_theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reducedMotion);
    localStorage.setItem("omr_reduced_motion", reducedMotion ? "1" : "0");
  }, [reducedMotion]);

  useEffect(() => {
    document.documentElement.style.fontSize = textSize === "large" ? "112.5%" : "100%";
    localStorage.setItem("omr_text_size", textSize);
  }, [textSize]);

  useEffect(() => {
    localStorage.setItem("omr_currency", currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem("omr_notify", notify ? "1" : "0");
  }, [notify]);

  useEffect(() => {
    localStorage.setItem("omr_region", region);
  }, [region]);

  useEffect(() => {
    localStorage.setItem("omr_notify_orders", notifyOrders ? "1" : "0");
  }, [notifyOrders]);

  useEffect(() => {
    localStorage.setItem("omr_notify_promos", notifyPromos ? "1" : "0");
  }, [notifyPromos]);

  useEffect(() => {
    localStorage.setItem("omr_notify_newsletter", notifyNewsletter ? "1" : "0");
  }, [notifyNewsletter]);

  useEffect(() => {
    localStorage.setItem("omr_lang", lang);
    if (lang === "en") {
      setUiDict({});
      return;
    }
    let alive = true;
    setTranslating(true);
    translateStrings(STRINGS, lang)
      .then((d) => alive && setUiDict(d))
      .finally(() => alive && setTranslating(false));
    return () => {
      alive = false;
    };
  }, [lang]);

  const t = useCallback((key) => uiDict[key] || STRINGS[key] || key, [uiDict]);

  const fmtPrice = useCallback(
    (usd) => {
      const v = usd * (RATES[currency] || 1);
      const s = SYMBOLS[currency] || "$";
      return currency === "INR" ? `${s}${Math.round(v)}` : `${s}${v.toFixed(2)}`;
    },
    [currency]
  );

  return (
    <SettingsContext.Provider
      value={{
        theme, setTheme, lang, setLang, textSize, setTextSize, reducedMotion, setReducedMotion,
        currency, setCurrency, notify, setNotify, region, setRegion,
        notifyOrders, setNotifyOrders, notifyPromos, setNotifyPromos, notifyNewsletter, setNotifyNewsletter,
        fmtPrice, t, translating,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
