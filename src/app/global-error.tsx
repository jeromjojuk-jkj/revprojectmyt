"use client";

// Shown when even the page frame can't render, e.g. while the datastore is unreachable.
// Self-contained (own <html>, inline styles): the app's layout and CSS may be what failed.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-IN">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#171717", color: "#fff", fontFamily: "Poppins, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" }}>
        <main style={{ maxWidth: 420, padding: 24, textAlign: "center" }}>
          <p style={{ fontSize: 40, fontWeight: 800, letterSpacing: "0.12em", color: "#FFD703", margin: 0 }}>KRIP</p>
          <h1 style={{ fontSize: 24, margin: "16px 0 8px" }}>We’ll be right back</h1>
          <p style={{ color: "rgba(255,255,255,.75)", lineHeight: 1.5, margin: 0 }}>
            The store is having a short technical problem. Your bag and any orders you’ve placed are safe. Please try again in a few minutes.
          </p>
          <button onClick={() => reset()} style={{ marginTop: 20, height: 44, padding: "0 22px", borderRadius: 12, border: 0, background: "#FFD703", color: "#171717", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
