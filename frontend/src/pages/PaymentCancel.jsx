import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { XCircle } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

export default function PaymentCancel() {
  const { t } = useSettings();
  return (
    <div className="min-h-screen grid place-items-center px-6 page-enter-scale" data-testid="payment-cancel-page">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="glass rounded-[2.5rem] p-12 md:p-16 max-w-lg text-center shadow-2xl"
      >
        <div className="mx-auto h-20 w-20 rounded-full bg-secondary/15 text-secondary grid place-items-center">
          <XCircle size={40} />
        </div>
        <h1 className="font-display font-black text-4xl tracking-tighter mt-8" data-testid="cancel-title">{t("cancelled_title")}</h1>
        <p className="mt-4 text-muted-foreground font-medium">{t("cancelled_sub")}</p>
        <Link
          data-testid="cancel-back-home-link"
          to="/"
          className="mt-10 inline-flex h-13 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-extrabold hover:scale-105 active:scale-95 transition-transform duration-300"
        >
          {t("keep_shopping")}
        </Link>
      </motion.div>
    </div>
  );
}
