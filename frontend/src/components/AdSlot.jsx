import React, { useEffect, useRef } from "react";

const ADSENSE_CLIENT = (import.meta.env.VITE_ADSENSE_CLIENT || "").trim();
const FORCE_PREVIEW = import.meta.env.VITE_ADSENSE_PREVIEW === "true";

let adsenseScriptPromise = null;

function loadAdSenseScript(client) {
  if (typeof window === "undefined" || !client) return Promise.resolve(false);
  if (window.adsbygoogle && document.querySelector('script[data-andes-adsense="true"]')) {
    return Promise.resolve(true);
  }
  if (!adsenseScriptPromise) {
    adsenseScriptPromise = new Promise((resolve) => {
      const existing = document.querySelector('script[data-andes-adsense="true"]');
      if (existing) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
      script.crossOrigin = "anonymous";
      script.dataset.andesAdsense = "true";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  }
  return adsenseScriptPromise;
}

function isPreviewEnvironment() {
  if (FORCE_PREVIEW) return true;
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.startsWith("preview.") ||
    host.endsWith(".vercel.app")
  );
}

const SURFACE_STYLES = {
  warm: {
    outer: "bg-[#F6F4EF] border-[#E5E1D8]",
    inner: "bg-white/75 border-[#E5E1D8]",
    label: "text-[#8A8478]",
    title: "text-[#081B33]",
    body: "text-[#526071]",
  },
  cool: {
    outer: "bg-[#F7F8FA] border-slate-200/80",
    inner: "bg-white border-slate-200/80",
    label: "text-[#64748B]",
    title: "text-[#081B33]",
    body: "text-[#526071]",
  },
  white: {
    outer: "bg-white border-slate-200/80",
    inner: "bg-[#F7F8FA] border-slate-200/80",
    label: "text-[#64748B]",
    title: "text-[#081B33]",
    body: "text-[#526071]",
  },
};

/**
 * Unobtrusive, theme-matched Google AdSense slot for Andes public pages.
 * - Live mode: renders a responsive Google AdSense <ins> when VITE_ADSENSE_CLIENT + slot are set.
 * - Preview mode: renders a quiet, editorial native frame on preview.andes.co.in / localhost
 *   so spacing and aesthetics can be reviewed before turning on live AdSense.
 * - Production safety: renders nothing (null) on andes.co.in until VITE_ADSENSE_CLIENT is configured.
 */
const AdSlot = ({
  slot = "",
  placement = "Section break",
  format = "horizontal",
  surface = "warm",
  className = "",
}) => {
  const insRef = useRef(null);
  const pushedRef = useRef(false);

  const isLiveConfigured = Boolean(ADSENSE_CLIENT && slot);
  const showPreview = !isLiveConfigured && isPreviewEnvironment();

  useEffect(() => {
    if (!isLiveConfigured || pushedRef.current) return;
    let active = true;

    loadAdSenseScript(ADSENSE_CLIENT).then((loaded) => {
      if (!active || !loaded || pushedRef.current || !insRef.current) return;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        pushedRef.current = true;
      } catch {
        // Silently ignore adblocker or duplicate-push errors
      }
    });

    return () => {
      active = false;
    };
  }, [isLiveConfigured]);

  if (!isLiveConfigured && !showPreview) {
    return null;
  }

  const palette = SURFACE_STYLES[surface] || SURFACE_STYLES.warm;
  const isNative = format === "fluid";

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placement}
      className={`w-full ${className}`}
    >
      <div
        className={`rounded-2xl sm:rounded-3xl border px-4 py-3 sm:px-6 sm:py-4 transition-colors ${palette.outer}`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className={`font-mono text-[10px] uppercase tracking-[0.14em] font-semibold ${palette.label}`}
          >
            Advertisement
          </span>
          {showPreview && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#EDF5FD] border border-[#D4E6FA] text-[#0A6FD8] font-mono text-[10px] font-semibold">
              Preview · {placement}
            </span>
          )}
        </div>

        {isLiveConfigured ? (
          <div className="w-full overflow-hidden rounded-xl min-h-[90px] flex items-center justify-center">
            <ins
              ref={insRef}
              className="adsbygoogle block w-full"
              style={{ display: "block", textAlign: "center" }}
              data-ad-client={ADSENSE_CLIENT}
              data-ad-slot={slot}
              data-ad-format={isNative ? "fluid" : "horizontal"}
              {...(isNative ? { "data-ad-layout": "in-article" } : {})}
              data-full-width-responsive="true"
            />
          </div>
        ) : (
          <div
            className={`rounded-xl border border-dashed px-4 py-4 sm:px-5 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${palette.inner}`}
          >
            <div className="space-y-1 min-w-0">
              <p className={`font-display text-sm font-bold tracking-[-0.01em] ${palette.title}`}>
                Quiet native Google AdSense unit ({isNative ? "In-article fluid" : "Slim responsive banner"})
              </p>
              <p className={`text-xs leading-relaxed ${palette.body}`}>
                Blends into the Andes palette with zero popups, zero sticky bars, and zero layout shift. Activates once{" "}
                <span className="font-mono text-[11px] text-[#081B33]">VITE_ADSENSE_CLIENT</span> is set.
              </p>
            </div>
            <span className="inline-flex items-center justify-center self-start sm:self-center shrink-0 h-8 px-3.5 rounded-full bg-[#081B33]/5 text-[#526071] font-mono text-[10px] font-semibold uppercase tracking-wider">
              728×90 / Responsive
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};

export default AdSlot;
