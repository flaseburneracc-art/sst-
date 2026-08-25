import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const upi = params.get("upi");
  const [state, setState] = useState("processing");
  const { clearCart } = useCart();
  const { t } = useSettings();

  useEffect(() => {
    if (upi) {
      setState("paid");
      clearCart();
      return;
    }
    if (!sessionId) {
      setState("error");
      return;
    }
    let tries = 0;
    const poll = async () => {
      try {
        const { data } = await api.get(`/payments/status/${sessionId}`);
        if (data.payment_status === "paid") {
          setState("paid");
          clearCart();
          return;
        }
      } catch {
        // keep polling
      }
      tries += 1;
      if (tries < 15) setTimeout(poll, 2000);
      else setState("error");
    };
    poll();
  }, [sessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen grid place-items-center px-6 page-enter-scale" data-testid="payment-success-page">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="glass rounded-[2.5rem] p-12 md:p-16 max-w-lg text-center shadow-2xl"
      >
        {state === "paid" ? (
          <>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }} className="mx-auto h-20 w-20 rounded-full bg-primary/15 text-primary grid place-items-center">
              <CheckCircle2 size={40} />
            </motion.div>
            <h1 className="font-display font-black text-4xl tracking-tighter mt-8" data-testid="success-title">{t("success_title")}</h1>
            <p className="mt-4 text-muted-foreground font-medium">{t("success_sub")}</p>
          </>
        ) : (
          <>
            <Loader2 size={44} className="mx-auto animate-spin text-primary" />
            <h1 className="font-display font-black text-3xl tracking-tighter mt-8" data-testid="processing-title">{t("processing")}</h1>
          </>
        )}
        <Link
          data-testid="back-home-link"
          to="/"
          className="mt-10 inline-flex h-13 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-extrabold hover:scale-105 active:scale-95 transition-transform duration-300"
        >
          {t("back_home")}
        </Link>
      </motion.div>
    </div>
  );
}
