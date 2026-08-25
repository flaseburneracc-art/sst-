import { Outlet } from "react-router-dom";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import SettingsPanel from "@/components/SettingsPanel";
import AuthDialog from "@/components/AuthDialog";

export default function Layout() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Nav />
      <main>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <SettingsPanel />
      <AuthDialog />
    </div>
  );
}
