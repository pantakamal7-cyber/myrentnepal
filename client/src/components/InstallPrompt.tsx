import { useEffect, useState } from "react";

/* Shows an "Install MYRENT app" button only when the browser offers
   installation (beforeinstallprompt) and the app is not already installed.
   On iPhone/iPad there is no such event — Safari users use
   Share -> Add to Home Screen, so nothing is shown there. */
export default function InstallPrompt() {
  const [deferred, setDeferred] = useState<any>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!deferred || dismissed) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 16,
        left: 16,
        right: 16,
        zIndex: 50,
        display: "flex",
        gap: 8,
        justifyContent: "center",
      }}
    >
      <button
        onClick={async () => {
          deferred.prompt();
          await deferred.userChoice;
          setDeferred(null);
        }}
        style={{
          background: "#C4622D",
          color: "#fff",
          border: 0,
          borderRadius: 999,
          padding: "12px 22px",
          fontSize: 15,
          fontWeight: 600,
          boxShadow: "0 4px 16px rgba(0,0,0,.25)",
          cursor: "pointer",
        }}
      >
        Install MYRENT app
      </button>
      <button
        aria-label="Dismiss install prompt"
        onClick={() => setDismissed(true)}
        style={{
          background: "#1A1208",
          color: "#F5EFE0",
          border: 0,
          borderRadius: 999,
          padding: "12px 16px",
          fontSize: 15,
          cursor: "pointer",
        }}
      >
        ✕
      </button>
    </div>
  );
}
