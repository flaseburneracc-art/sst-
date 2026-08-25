import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { SettingsProvider, useSettings } from "@/context/SettingsContext";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { UiProvider } from "@/context/UiContext";
import { useLenis } from "@/hooks/useLenis";
import Layout from "@/components/Layout";
import FrostPreloader from "@/components/FrostPreloader";
import Home from "@/pages/Home";
import Orders from "@/pages/Orders";
import ProductDetail from "@/pages/ProductDetail";
import AskOmri from "@/pages/AskOmri";
import Gallery from "@/pages/Gallery";
import PaymentSuccess from "@/pages/PaymentSuccess";
import PaymentCancel from "@/pages/PaymentCancel";
import AuthCallback from "@/pages/AuthCallback";

function Shell() {
  const { reducedMotion, theme } = useSettings();
  const location = useLocation();
  useLenis(!reducedMotion);
  // Synchronous hash check: process OAuth session_id before any route renders
  if (location.hash?.includes("session_id=")) {
    return <AuthCallback />;
  }
  return (
    <>
      <FrostPreloader />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/ask" element={<AskOmri />} />
          <Route path="/gallery" element={<Gallery />} />
        </Route>
        <Route path="/payment/success" element={<PaymentSuccess />} />
        <Route path="/payment/cancel" element={<PaymentCancel />} />
      </Routes>
      <Toaster position="top-center" theme={theme} richColors />
    </>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <CartProvider>
          <UiProvider>
            <BrowserRouter>
              <Shell />
            </BrowserRouter>
          </UiProvider>
        </CartProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}
