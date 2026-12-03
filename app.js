(function () {
  const APP_STORE_URL = "https://apps.apple.com/app/id1575128664";

  // 1. Smart Navbar CTA: on desktop scrolls to QR dock, on mobile opens App Store directly
  const navCta = document.getElementById("nav-cta");
  if (navCta) {
    navCta.addEventListener("click", (e) => {
      if (window.innerWidth >= 900) {
        const target = document.getElementById("download");
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  }

  // 2. Interactive Hero Telegram Chat: tap any sticker in tray to drop it into chat
  const chatStream = document.getElementById("tg-messages");
  const trayButtons = document.querySelectorAll("[data-drop-sticker]");
  const reactions = ["🔥 3", "😂 5", "❤️ 4", "⚡ 2", "🤘 6", "💯 4"];

  if (chatStream && trayButtons.length) {
    trayButtons.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const src = btn.getAttribute("data-drop-sticker");
        const alt = btn.getAttribute("data-drop-alt") || "Sticker";
        const row = document.createElement("div");
        row.className = "tg-sticker-row tg-sticker-row--out";
        row.innerHTML = `
          <div class="tg-sticker-wrap">
            <img class="tg-sticker-img tg-sticker-img--sm" src="${src}" alt="${alt}" />
            <span class="tg-reaction">${reactions[idx % reactions.length]}</span>
          </div>`;
        chatStream.appendChild(row);
        // Keep chat tidy
        while (chatStream.children.length > 7) {
          chatStream.removeChild(chatStream.children[1]);
        }
        chatStream.scrollTop = chatStream.scrollHeight;
      });
    });
  }

  // 3. Interactive Smart Emoji Match demo
  const emojiKeys = document.querySelectorAll("[data-emoji-pick]");
  const emojiTiles = document.querySelectorAll("[data-emoji-tile]");

  function selectEmoji(key) {
    emojiKeys.forEach((el) => el.classList.toggle("is-active", el.getAttribute("data-emoji-pick") === key));
    emojiTiles.forEach((el) => el.classList.toggle("is-matched", el.getAttribute("data-emoji-tile") === key));
  }

  if (emojiKeys.length && emojiTiles.length) {
    emojiKeys.forEach((btn) => {
      btn.addEventListener("click", () => selectEmoji(btn.getAttribute("data-emoji-pick")));
      btn.addEventListener("mouseenter", () => selectEmoji(btn.getAttribute("data-emoji-pick")));
    });
    selectEmoji("laugh");
  }

  // 4. Sticky Mobile CTA bar appears once user scrolls past Hero CTA
  const stickyBar = document.getElementById("sticky-mobile-cta");
  const heroTrigger = document.getElementById("hero-section");
  if (stickyBar && heroTrigger && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        stickyBar.classList.toggle("is-visible", !entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(heroTrigger);
  }

  // Ensure direct links always point to canonical App Store URL
  document.querySelectorAll("[data-appstore-link]").forEach((a) => {
    a.setAttribute("href", APP_STORE_URL);
  });
})();
