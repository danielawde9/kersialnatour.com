const measurementId = "G-515BZHY1KW";
const productionHost = "kersialnatour.com";
const storageKey = "kersi-consent";
const choiceLifetime = 365 * 24 * 60 * 60 * 1000;

type Choice = "granted" | "denied";

// Google's tag reads the `arguments` object itself. A plain array is ignored.
function gtag(..._args: unknown[]) {
  (window.dataLayer ??= []).push(arguments);
}

function savedChoice(): Choice | undefined {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    const { analytics, at } = saved as { analytics?: unknown; at?: unknown };
    const fresh = typeof at === "number" && Date.now() - at < choiceLifetime;
    if (fresh && (analytics === "granted" || analytics === "denied"))
      return analytics;
  } catch {
    // Storage can be blocked or edited by hand. Ask again, and track nothing.
  }
  return undefined;
}

function saveChoice(analytics: Choice) {
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ analytics, at: Date.now() }),
    );
  } catch {
    // The choice still applies to this page.
  }
}

// Google reads the address and referrer itself, and this property ignores
// settings sent by the page. Clean the address before its tag can load. The site
// uses no query text, so only campaign tags are kept.
function cleanAddress() {
  const url = new URL(location.href);
  for (const name of [...url.searchParams.keys()])
    if (!/^utm_[a-z_]+$/.test(name)) url.searchParams.delete(name);
  if (url.href !== location.href) history.replaceState(history.state, "", url);
}

function removeAnalyticsCookies() {
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!name || !/^_ga(_|$)/.test(name)) continue;
    for (const domain of ["", `; Domain=${productionHost}`])
      document.cookie = `${name}=; Path=/; Max-Age=0${domain}`;
  }
}

let tagLoaded = false;

function applyChoice(choice: Choice) {
  if (location.hostname !== productionHost) return;
  window[`ga-disable-${measurementId}`] = choice === "denied";
  if (choice === "denied") {
    if (tagLoaded) gtag("consent", "update", { analytics_storage: "denied" });
    removeAnalyticsCookies();
    return;
  }

  gtag("consent", "update", { analytics_storage: "granted" });
  if (tagLoaded) return;
  tagLoaded = true;
  gtag("js", new Date());
  gtag("config", measurementId);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.append(script);
}

function start() {
  cleanAddress();
  const banner = document.querySelector<HTMLElement>("[data-consent]");
  const settings = document.querySelector<HTMLButtonElement>(
    "[data-consent-settings]",
  );
  if (!banner || !settings) return;

  gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });

  const close = () => {
    const hadFocus = banner.contains(document.activeElement);
    banner.hidden = true;
    if (hadFocus) settings.focus({ preventScroll: true });
  };
  for (const button of banner.querySelectorAll<HTMLButtonElement>(
    "[data-choice]",
  )) {
    button.addEventListener("click", () => {
      const choice = button.dataset.choice === "granted" ? "granted" : "denied";
      saveChoice(choice);
      applyChoice(choice);
      close();
    });
  }
  settings.addEventListener("click", () => {
    banner.hidden = false;
    banner.focus();
  });
  // Escape leaves the earlier choice as it was. A first visit still has to choose.
  banner.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && savedChoice()) close();
  });
  settings.hidden = false;

  const choice = savedChoice();
  if (choice) applyChoice(choice);
  else banner.hidden = false;
}

start();
