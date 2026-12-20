import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import App from "./App";
import "./styles.css";

const client = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: true, retry: 1 } },
});

// Bas de la barre d'onglets flottante : à 12 px du bord, au-dessus de la zone du geste sur iPhone.
document.documentElement.style.setProperty("--bas-barre", "max(12px, calc(env(safe-area-inset-bottom) - 8px))");

// Les toasts se posent au-dessus de la barre (64 px) + 12 px.
const decalage = "calc(var(--bas-barre) + 64px + 12px)";

createRoot(document.getElementById("racine")!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <App />
      <Toaster
        position="bottom-center"
        theme="system"
        duration={4000}
        richColors
        visibleToasts={2}
        offset={{ bottom: decalage, left: 16, right: 16 }}
        mobileOffset={{ bottom: decalage, left: 16, right: 16 }}
        style={
          {
            "--normal-bg": "var(--surface-3)",
            "--normal-text": "var(--texte)",
            "--normal-border": "var(--ligne-forte)",
            "--success-bg": "var(--succes-fond)",
            "--success-text": "var(--succes)",
            "--success-border": "var(--ligne-forte)",
            "--error-bg": "var(--erreur-fond)",
            "--error-text": "var(--erreur)",
            "--error-border": "var(--ligne-forte)",
            "--border-radius": "var(--radius-vignette)",
            fontFamily: "var(--font-sans)",
          } as React.CSSProperties
        }
      />
    </QueryClientProvider>
  </StrictMode>,
);
