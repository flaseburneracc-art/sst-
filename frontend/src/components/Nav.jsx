import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ShoppingBag, Settings as SettingsIcon, Sun, Moon, LogOut, User, Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";
import { useUi } from "@/context/UiContext";
import { toast } from "sonner";

const LINKS = [
  { key: "shop", href: "/#shop", id: "nav-shop-link" },
  { key: "story", href: "/#story", id: "nav-story-link" },
  { key: "delivery", href: "/#delivery", id: "nav-delivery-link" },
  { key: "club", href: "/#club", id: "nav-club-link" },
  { key: "manifesto", href: "/#manifesto", id: "nav-manifesto-link" },
  { key: "source", href: "/#source", id: "nav-source-link" },
  { key: "faq", href: "/ask", id: "nav-ask-link" },
];

export default function Nav() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { t, theme, setTheme } = useSettings();
  const ui = useUi();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="fixed top-2.5 sm:top-4 left-1/2 -translate-x-1/2 z-50 w-[min(1180px,96vw)]">
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      >
        <nav className="glass rounded-full pl-4 sm:pl-6 pr-1.5 sm:pr-3 py-1.5 sm:py-2.5 flex items-center justify-between gap-1 shadow-lg shadow-black/5" data-testid="main-nav">
          <a href="/#top" data-testid="nav-logo" className="font-display font-black text-xl sm:text-2xl tracking-tighter leading-none shrink-0">
            omr<span className="text-primary">.</span>
          </a>
          <div className="hidden lg:flex items-center gap-6 text-[13px] font-bold uppercase tracking-widest">
            {LINKS.map((l) => (
              <a key={l.key} data-testid={l.id} href={l.href} className="hover:text-primary transition-colors duration-300">
                {t(l.key)}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
            <button
              data-testid="nav-menu-button"
              aria-label="menu"
              onClick={() => setMenuOpen((o) => !o)}
              className="lg:hidden h-9 w-9 rounded-full grid place-items-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300"
            >
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
            <button
              data-testid="nav-theme-toggle"
              aria-label="toggle theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-full grid place-items-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              data-testid="nav-settings-button"
              aria-label="settings"
              onClick={() => ui.setSettingsOpen(true)}
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-full grid place-items-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300"
            >
              <SettingsIcon size={16} />
            </button>
            <button
              data-testid="nav-cart-button"
              aria-label="cart"
              onClick={() => ui.setCartOpen(true)}
              className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-full grid place-items-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300"
            >
              <ShoppingBag size={16} />
              {count > 0 && (
                <span data-testid="cart-count-badge" className="absolute -top-0.5 -right-0.5 h-5 min-w-5 px-1 rounded-full bg-secondary text-secondary-foreground text-[10px] font-black grid place-items-center">
                  {count}
                </span>
              )}
            </button>
            {user ? (
              <div className="flex items-center gap-0.5 sm:gap-1.5">
                <Link
                  to="/orders"
                  data-testid="nav-user-chip"
                  className="flex items-center gap-2 text-xs font-bold bg-primary/15 text-primary rounded-full px-1.5 sm:px-3 py-1.5 sm:py-2 hover:bg-primary/25 transition-colors duration-300"
                >
                  {user.picture ? (
                    <img src={user.picture} alt="" data-testid="nav-avatar" className="h-6 w-6 rounded-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <User size={13} />
                  )}
                  <span className="hidden sm:inline">{user.name || user.email}</span>
                </Link>
                <button
                  data-testid="nav-logout-button"
                  aria-label="logout"
                  onClick={async () => { await logout(); toast(t("bye")); }}
                  className="h-9 w-9 sm:h-10 sm:w-10 rounded-full grid place-items-center hover:bg-secondary/15 hover:text-secondary transition-colors duration-300"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                data-testid="nav-login-button"
                onClick={() => ui.setAuthOpen(true)}
                className="ml-0.5 h-9 sm:h-10 px-3.5 sm:px-5 rounded-full bg-primary text-primary-foreground text-xs sm:text-sm font-extrabold hover:scale-105 active:scale-95 transition-transform duration-300 whitespace-nowrap"
              >
                {t("login")}
              </button>
            )}
          </div>
        </nav>
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden glass-strong rounded-3xl mt-2 p-3 flex flex-col shadow-xl"
              data-testid="mobile-menu"
            >
              {LINKS.map((l) => (
                <a
                  key={l.key}
                  data-testid={`mobile-${l.id}`}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-3 rounded-2xl font-extrabold text-sm uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/10 transition-colors duration-300"
                >
                  {t(l.key)}
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </div>
  );
}
