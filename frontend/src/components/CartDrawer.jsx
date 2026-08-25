import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, Lock, IndianRupee } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useUi } from "@/context/UiContext";
import { api, apiError } from "@/lib/api";

export default function CartDrawer() {
  const { cart, pmap, setQty, remove, subtotal, pt, clearCart } = useCart();
  const { user } = useAuth();
  const { t, fmtPrice, currency } = useSettings();
  const ui = useUi();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [providers, setProviders] = useState({ razorpay: false });

  useEffect(() => {
    api.get("/integrations/status").then((r) => setProviders(r.data)).catch(() => {});
  }, []);

  const loadRazorpayScript = () =>
    new Promise((res) => {
      if (window.Razorpay) return res(true);
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => res(true);
      s.onerror = () => res(false);
      document.body.appendChild(s);
    });

  const handleUpi = async () => {
    if (!user) {
      ui.setCartOpen(false);
      ui.setAuthOpen(true);
      toast(t("signin_to_checkout"));
      return;
    }
    setLoading(true);
    try {
      const ok = await loadRazorpayScript();
      if (!ok) throw new Error("Could not load Razorpay");
      const { data } = await api.post("/payments/razorpay/order", {
        items: cart.map((i) => ({ slug: i.slug, qty: i.qty })),
      });
      const rzp = new window.Razorpay({
        key: data.key_id,
        amount: data.amount,
        currency: "INR",
        order_id: data.order_id,
        name: "omr water co",
        description: "Cold crate",
        prefill: { name: user.name, email: user.email },
        theme: { color: "#00E5FF" },
        handler: async (resp) => {
          try {
            await api.post("/payments/razorpay/verify", resp);
            clearCart();
            ui.setCartOpen(false);
            navigate("/payment/success?upi=1");
          } catch (e) {
            toast.error(apiError(e));
          }
        },
      });
      rzp.open();
      setLoading(false);
    } catch (e) {
      toast.error(apiError(e));
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      ui.setCartOpen(false);
      ui.setAuthOpen(true);
      toast(t("signin_to_checkout"));
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/payments/checkout", {
        items: cart.map((i) => ({ slug: i.slug, qty: i.qty })),
        origin_url: window.location.origin,
      });
      window.location.href = data.checkout_url;
    } catch (e) {
      toast.error(apiError(e));
      setLoading(false);
    }
  };

  return (
    <Sheet open={ui.cartOpen} onOpenChange={ui.setCartOpen}>
      <SheetContent side="right" className="glass-strong w-full sm:max-w-md border-l-0 flex flex-col" data-testid="cart-drawer">
        <SheetHeader>
          <SheetTitle className="font-display font-black text-3xl tracking-tighter">{t("cart_title")}</SheetTitle>
        </SheetHeader>

        {cart.length === 0 ? (
          <p className="mt-10 text-muted-foreground font-medium" data-testid="cart-empty-message">{t("cart_empty")}</p>
        ) : (
          <>
            <div className="mt-8 flex-1 overflow-y-auto space-y-4 pr-1">
              {cart.map((item) => {
                const p = pmap[item.slug];
                if (!p) return null;
                return (
                  <div key={item.slug} className="glass rounded-2xl p-3 flex gap-3 items-center" data-testid={`cart-item-${item.slug}`}>
                    <img src={p.image} alt={p.name} className="h-16 w-16 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-extrabold truncate">{p.name}</p>
                      <p className="text-xs text-muted-foreground font-bold">{pt(p.slug, "tagline", p.tagline)}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          data-testid={`qty-minus-${item.slug}`}
                          onClick={() => setQty(item.slug, item.qty - 1)}
                          className="h-7 w-7 rounded-full glass grid place-items-center hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
                          aria-label="decrease"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-sm font-black w-5 text-center" data-testid={`qty-${item.slug}`}>{item.qty}</span>
                        <button
                          data-testid={`qty-plus-${item.slug}`}
                          onClick={() => setQty(item.slug, item.qty + 1)}
                          className="h-7 w-7 rounded-full glass grid place-items-center hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
                          aria-label="increase"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display font-black">{fmtPrice(p.price * item.qty)}</p>
                      <button
                        data-testid={`remove-${item.slug}`}
                        onClick={() => remove(item.slug)}
                        className="mt-2 text-muted-foreground hover:text-secondary transition-colors"
                        aria-label="remove"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-6 mt-4 border-t border-black/10 dark:border-white/10">
              <div className="flex items-center justify-between">
                <span className="font-bold text-muted-foreground">{t("subtotal")}</span>
                <span className="font-display font-black text-3xl" data-testid="cart-subtotal">{fmtPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-primary">{t("free_shipping")}</p>
              {currency !== "USD" && (
                <p className="mt-1 text-[11px] font-bold text-muted-foreground" data-testid="billed-note">{t("billed_note")}</p>
              )}
              <div className="mt-4 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground" data-testid="checkout-steps">
                <span>{t("step1")}</span>
                <span>{t("step2")}</span>
                <span>{t("step3")}</span>
              </div>
              <button
                data-testid="cart-checkout-button"
                disabled={loading}
                onClick={handleCheckout}
                className="mt-4 w-full h-14 rounded-full bg-primary text-primary-foreground font-extrabold inline-flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform duration-300 shadow-xl shadow-primary/30 disabled:opacity-60 disabled:pointer-events-none"
              >
                <Lock size={15} /> {loading ? "…" : t("checkout")}
              </button>
              <p className="mt-3 text-center text-[11px] text-muted-foreground font-semibold" data-testid="checkout-hint">{t("checkout_hint")}</p>
              {providers.razorpay && (
                <button
                  data-testid="upi-checkout-button"
                  disabled={loading}
                  onClick={handleUpi}
                  className="mt-3 w-full h-14 rounded-full bg-secondary text-secondary-foreground font-extrabold inline-flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform duration-300 shadow-xl shadow-secondary/30 disabled:opacity-60 disabled:pointer-events-none"
                >
                  <IndianRupee size={15} /> {t("pay_upi")}
                </button>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
