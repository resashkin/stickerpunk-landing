(() => {
  if (location.hostname !== "stickerpunk.space" || navigator.globalPrivacyControl ||
      navigator.doNotTrack === "1" || !crypto.randomUUID) return;

  const sources = {
    gemini: ["gemini.google.com"],
    copilot: ["copilot.microsoft.com"],
    google: ["google.com", "google.ru", "google.co.uk", "google.de", "google.fr", "google.rs"],
    bing: ["bing.com"],
    chatgpt: ["chatgpt.com", "chat.openai.com"],
    perplexity: ["perplexity.ai"],
    claude: ["claude.ai"],
    reddit: ["reddit.com", "redd.it"],
    producthunt: ["producthunt.com"],
    instagram: ["instagram.com", "l.instagram.com"],
    telegram: ["t.me", "telegram.org", "web.telegram.org"],
    youtube: ["youtube.com", "youtu.be", "m.youtube.com"],
    tiktok: ["tiktok.com", "vm.tiktok.com", "vt.tiktok.com"],
    threads: ["threads.net", "threads.com", "l.threads.net"]
  };

  function source() {
    const tag = new URLSearchParams(location.search).get("utm_source")?.toLowerCase();
    if (tag) {
      for (const [name, domains] of Object.entries(sources)) {
        if (tag === name || domains.includes(tag)) return name;
      }
    }
    if (!document.referrer) return "direct_or_unknown";
    const host = new URL(document.referrer).hostname;
    if (host === location.hostname) return "internal";
    for (const [name, domains] of Object.entries(sources)) {
      if (domains.some(domain => host === domain || host.endsWith(`.${domain}`))) return name;
    }
    return "other";
  }

  // One page load, not a persistent visitor or an iOS install.
  const pageId = crypto.randomUUID();
  const context = {
    page: new URL(document.querySelector('link[rel="canonical"]').href).pathname,
    language: document.documentElement.lang,
    source: source(),
    $process_person_profile: false,
    $geoip_disable: true,
    $ip: "0.0.0.0"
  };

  async function track(event, properties = {}) {
    const response = await fetch("https://eu.i.posthog.com/i/v0/e/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      body: JSON.stringify({
        api_key: "phc_uU4XV3WBd2XKoNopYNvPVzPMSjbCFYVFqmx4rjAXVksN",
        distinct_id: pageId,
        event,
        properties: { ...context, ...properties }
      })
    });
    if (!response.ok) throw new Error(`PostHog HTTP ${response.status}`);
  }

  function recordClick(event) {
    if (event.defaultPrevented || (event.type === "auxclick" && event.button !== 1)) return;
    const link = event.target.closest("a[data-appstore-link]");
    if (!link) return;
    track("landing_app_store_click", {
      campaign: new URL(link.href).searchParams.get("ct"),
      placement: link.dataset.appstoreLink
    }).catch(console.warn);
  }

  document.addEventListener("click", recordClick);
  document.addEventListener("auxclick", recordClick);
  track("landing_page_view").catch(console.warn);
})();
