// Lazy route loaders shared by App.jsx and Navbar.jsx so public pages
// warm silently in the background after initial paint (zero switch stutter).

export const routeLoaders = {
  "/": () => import("../pages/LandingPage"),
  "/services": () => import("../pages/NewServicePage"),
  "/how-it-works": () => import("../pages/Working"),
  "/andes-assured": () => import("../pages/AndesAssured"),
  "/about": () => import("../pages/AboutPage"),
  "/contact": () => import("../pages/ContactUs"),
  "/download": () => import("../pages/DownloadPage"),
};

const prefetched = new Set();

export const prefetchRoute = (path) => {
  const loader = routeLoaders[path];
  if (!loader || prefetched.has(path)) return;
  prefetched.add(path);
  loader().catch(() => {
    prefetched.delete(path);
  });
};

// Gently warm all main public nav routes one-by-one during browser idle time
// so initial hero load is unaffected while subsequent tab switches are instant.
export const schedulePublicRoutePrefetch = (currentPath = "/") => {
  const queue = ["/services", "/how-it-works", "/andes-assured", "/about", "/contact"].filter(
    (p) => p !== currentPath && !prefetched.has(p)
  );
  if (queue.length === 0) return () => {};

  const timers = [];
  let cancelled = false;

  const scheduleNext = (index) => {
    if (cancelled || index >= queue.length) return;
    const run = () => {
      if (cancelled) return;
      prefetchRoute(queue[index]);
      const t = window.setTimeout(() => scheduleNext(index + 1), 450);
      timers.push(t);
    };

    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(run, { timeout: 2000 });
      timers.push({ idleId: id });
    } else {
      const t = window.setTimeout(run, 300);
      timers.push(t);
    }
  };

  // Wait 1.2s after first mount so hero LCP & initial paint finish completely
  const initialTimer = window.setTimeout(() => scheduleNext(0), 1200);
  timers.push(initialTimer);

  return () => {
    cancelled = true;
    timers.forEach((entry) => {
      if (typeof entry === "object" && entry?.idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(entry.idleId);
      } else {
        window.clearTimeout(entry);
      }
    });
  };
};
