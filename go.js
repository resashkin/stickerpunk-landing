(() => {
  const meta = document.documentElement.dataset;
  const source = meta.source || "social";
  const campaign = meta.campaign || `${source}_bio`;
  const appStoreUrl = `https://apps.apple.com/app/apple-store/id1575128664?pt=127707212&ct=${encodeURIComponent(campaign)}&mt=8`;
  const playReferrer = encodeURIComponent(`utm_source=${source}&utm_medium=social&utm_campaign=${campaign}`);
  const playStoreUrl = `https://play.google.com/store/apps/details?id=com.sashkyn.stickerpunk&referrer=${playReferrer}`;
  const webPath = meta.webPath || "/";
  const webUrl = `https://stickerpunk.space${webPath}?utm_source=${encodeURIComponent(source)}&utm_medium=social&utm_campaign=${encodeURIComponent(campaign)}`;

  const iosBtn = document.getElementById("btn-ios");
  const androidBtn = document.getElementById("btn-android");
  const webBtn = document.getElementById("btn-web");
  if (iosBtn) iosBtn.href = appStoreUrl;
  if (androidBtn) androidBtn.href = playStoreUrl;
  if (webBtn) webBtn.href = webUrl;

  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const target = isIOS ? appStoreUrl : isAndroid ? playStoreUrl : webUrl;

  function fireAndRedirect() {
    const canTrack =
      location.hostname === "stickerpunk.space" &&
      !navigator.globalPrivacyControl &&
      navigator.doNotTrack !== "1" &&
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function";

    const redirect = () => location.replace(target);

    if (!canTrack) {
      redirect();
      return;
    }

    const done = Promise.race([
      fetch("https://eu.i.posthog.com/i/v0/e/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        credentials: "omit",
        referrerPolicy: "no-referrer",
        body: JSON.stringify({
          api_key: "phc_uU4XV3WBd2XKoNopYNvPVzPMSjbCFYVFqmx4rjAXVksN",
          distinct_id: crypto.randomUUID(),
          event: "social_link_click",
          properties: {
            source,
            campaign,
            platform: isIOS ? "ios" : isAndroid ? "android" : "desktop",
            $process_person_profile: false,
            $geoip_disable: true,
            $ip: "0.0.0.0"
          }
        })
      }).catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 350))
    ]);

    done.then(redirect);
  }

  fireAndRedirect();
})();
