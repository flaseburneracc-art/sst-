import { createContext, useContext, useState } from "react";

const UiContext = createContext(null);

export function UiProvider({ children }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  return (
    <UiContext.Provider value={{ cartOpen, setCartOpen, settingsOpen, setSettingsOpen, authOpen, setAuthOpen }}>
      {children}
    </UiContext.Provider>
  );
}

export function useUi() {
  return useContext(UiContext);
}
