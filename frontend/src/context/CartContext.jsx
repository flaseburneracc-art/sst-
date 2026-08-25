import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { translateStrings } from "@/lib/strings";
import { useSettings } from "@/context/SettingsContext";
import { useAuth } from "@/context/AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { lang } = useSettings();
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [pDict, setPDict] = useState({});
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("omr_cart") || "[]");
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("omr_wishlist") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    api.get("/products").then((r) => setProducts(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem("omr_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (user) {
      api.get("/wishlist").then((r) => setWishlist(r.data.slugs || [])).catch(() => {});
    } else if (user === false) {
      try {
        setWishlist(JSON.parse(localStorage.getItem("omr_wishlist") || "[]"));
      } catch {
        // keep current
      }
    }
  }, [user]);

  const toggleWish = async (slug) => {
    const added = !wishlist.includes(slug);
    if (user) {
      try {
        const { data } = await api.post("/wishlist/toggle", { slug });
        setWishlist(data.slugs || []);
        return (data.slugs || []).includes(slug);
      } catch {
        return !added;
      }
    }
    const next = added ? [...wishlist, slug] : wishlist.filter((s) => s !== slug);
    setWishlist(next);
    localStorage.setItem("omr_wishlist", JSON.stringify(next));
    return added;
  };

  useEffect(() => {
    if (!products.length || lang === "en") {
      setPDict({});
      return;
    }
    const texts = {};
    products.forEach((p) => {
      texts[`p_${p.slug}_tagline`] = p.tagline;
      texts[`p_${p.slug}_desc`] = p.desc;
      texts[`p_${p.slug}_badge`] = p.badge;
    });
    let alive = true;
    translateStrings(texts, lang).then((d) => alive && setPDict(d));
    return () => {
      alive = false;
    };
  }, [products, lang]);

  const add = (slug) =>
    setCart((c) => {
      const found = c.find((i) => i.slug === slug);
      if (found) return c.map((i) => (i.slug === slug ? { ...i, qty: Math.min(50, i.qty + 1) } : i));
      return [...c, { slug, qty: 1 }];
    });

  const remove = (slug) => setCart((c) => c.filter((i) => i.slug !== slug));

  const setQty = (slug, qty) =>
    setCart((c) => (qty <= 0 ? c.filter((i) => i.slug !== slug) : c.map((i) => (i.slug === slug ? { ...i, qty } : i))));

  const clearCart = () => setCart([]);

  const pmap = useMemo(() => Object.fromEntries(products.map((p) => [p.slug, p])), [products]);
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + (pmap[i.slug]?.price || 0) * i.qty, 0);

  const pt = (slug, field, fallback) => pDict[`p_${slug}_${field}`] || fallback;

  return (
    <CartContext.Provider value={{ products, cart, add, remove, setQty, clearCart, count, subtotal, pmap, pt, wishlist, toggleWish }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
