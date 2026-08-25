import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Plus, Heart } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";

export default function Products() {
  const { products, add, pt, wishlist, toggleWish } = useCart();
  const { t, fmtPrice } = useSettings();

  return (
    <section id="shop" className="relative py-28 md:py-36" data-testid="products-section">
      <div className="w-[min(1180px,94vw)] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-secondary">{t("shop_kicker")}</p>
          <h2 className="font-display font-black tracking-tighter text-4xl sm:text-5xl lg:text-6xl mt-4 leading-[0.95]">
            {t("shop_title")}
          </h2>
          <p className="mt-5 text-muted-foreground font-medium md:text-lg">{t("shop_sub")}</p>
        </motion.div>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p, i) => (
            <motion.article
              key={p.slug}
              data-testid={`product-card-${p.slug}`}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: (i % 3) * 0.12, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -10 }}
              className="relative glass rounded-[2rem] overflow-hidden group shadow-xl shadow-black/5"
            >
              <Link to={`/product/${p.slug}`} data-testid={`product-link-${p.slug}`} className="block relative h-60 overflow-hidden">
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                />
                <span className="absolute top-4 left-4 glass-strong rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest">
                  {pt(p.slug, "badge", p.badge)}
                </span>
                <span className="absolute bottom-4 right-4 glass-strong rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest">
                  {p.size}
                </span>
              </Link>
              <button
                data-testid={`wish-${p.slug}`}
                aria-label="save"
                onClick={async () => {
                  const added = await toggleWish(p.slug);
                  toast(added ? t("saved") : t("unsaved"));
                }}
                className="absolute top-16 right-3 z-10 h-9 w-9 rounded-full glass-strong grid place-items-center hover:scale-110 active:scale-95 transition-transform duration-300"
              >
                <Heart size={15} className={wishlist.includes(p.slug) ? "fill-secondary text-secondary" : ""} />
              </button>
              <div className="p-6">
                <Link to={`/product/${p.slug}`} className="hover:text-primary transition-colors duration-300">
                  <h3 className="font-display font-extrabold text-2xl tracking-tight">{p.name}</h3>
                </Link>
                <p className="text-primary font-bold text-sm mt-1">{pt(p.slug, "tagline", p.tagline)}</p>
                <p className="text-muted-foreground text-sm mt-3 leading-relaxed min-h-[3.5rem]">{pt(p.slug, "desc", p.desc)}</p>
                <div className="mt-5 flex items-center justify-between">
                  <span className="font-display font-black text-2xl">{fmtPrice(p.price)}</span>
                  <button
                    data-testid={`add-to-cart-${p.slug}`}
                    onClick={() => { add(p.slug); toast.success(t("added")); }}
                    className="h-11 pl-5 pr-4 rounded-full bg-primary text-primary-foreground text-sm font-extrabold inline-flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform duration-300 shadow-lg shadow-primary/25"
                  >
                    {t("add_to_cart")} <Plus size={16} strokeWidth={3} />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
