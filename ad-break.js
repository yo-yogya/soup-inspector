"use strict";

const adBreaks = (() => {
  const get = id => document.getElementById(id);
  const card = get("ad-card");
  const skip = get("skip-ad");
  const wait = get("ad-wait");
  const ads = Array.isArray(window.ADS) ? window.ADS.filter(ad => ad && ad.enabled) : [];
  const seen = [];
  let cursor = 0;
  let cancelBreak = () => {};

  function localPicture(path) {
    if (typeof path !== "string" || !path) return false;
    try {
      const folder = new URL("assets/ads/", document.baseURI);
      return new URL(path, document.baseURI).href.startsWith(folder.href);
    } catch {
      return false;
    }
  }

  function render(ad, preview = false) {
    card.replaceChildren();
    const empty = ad.placeholder || !(ad.title || ad.text || ad.image);
    card.className = empty ? "vacant" : "sponsor";
    const title = document.createElement("h2");
    const text = document.createElement("p");
    title.textContent = empty ? "YOUR AD HERE" : ad.title || "";
    text.textContent = empty ? "" : ad.text || "";
    const picture = new Image();
    picture.alt = "";
    picture.hidden = true;
    card.append(picture, title, text);

    function fallback() {
      picture.remove();
      if (!title.textContent && !text.textContent) {
        title.textContent = "YOUR AD HERE";
        card.className = "vacant";
      }
      if (preview && ad.image) get("ad-status").textContent = "Image unavailable · using text";
    }
    if (empty) return;
    if (!localPicture(ad.image)) return fallback();
    picture.onload = () => { picture.hidden = false; };
    picture.onerror = () => {
      if (picture.parentNode === card) fallback();
    };
    picture.src = ad.image;
  }

  function resetRun() {
    cancelBreak();
    seen.length = 0;
  }

  function play(onSkip) {
    const ad = ads[cursor];
    cursor = (cursor + 1) % ads.length;
    render(ad);
    card.scrollTop = 0;
    skip.hidden = true;
    wait.hidden = false;
    let remaining = 3000;
    let visibleSince = null;
    let timer;

    function countdown() {
      clearTimeout(timer);
      const now = performance.now();
      if (visibleSince !== null) remaining -= now - visibleSince;
      visibleSince = document.hidden ? null : now;
      wait.textContent = "Skip in " + Math.max(1, Math.ceil(remaining / 1000)) + "s";
      if (document.hidden) return;
      if (remaining > 0) {
        timer = setTimeout(countdown, Math.min(100, Math.ceil(remaining)));
        return;
      }
      document.removeEventListener("visibilitychange", countdown);
      wait.hidden = true;
      skip.hidden = false;
      skip.focus({ preventScroll: true });
    }
    cancelBreak = () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", countdown);
      skip.onclick = null;
    };
    skip.onclick = () => {
      if (skip.hidden || document.hidden) return;
      cancelBreak();
      const hasPicture = !!card.querySelector("img:not([hidden])");
      const hasCopy = card.querySelector("p").textContent.trim() ||
        (!ad.image && card.querySelector("h2").textContent.trim());
      if (card.classList.contains("sponsor") && (hasPicture || hasCopy)) seen.push(ad);
      onSkip();
    };
    document.addEventListener("visibilitychange", countdown);
    countdown();
  }

  function preview() {
    get("ad-heading").textContent = "Ad preview";
    get("ad-summary").hidden = get("ad-footer").hidden = true;
    get("ad-tools").hidden = false;
    const label = get("ad-status");
    label.hidden = false;
    const previous = get("previous-ad");
    const next = get("next-ad");
    previous.disabled = next.disabled = ads.length < 2;
    if (!ads.length) {
      card.className = "vacant";
      card.textContent = "No enabled ads. Classic shifts will continue without breaks.";
      label.textContent = Array.isArray(window.ADS) ? "Ads off" : "Check ads.js for errors";
      get("ad-position").textContent = "0 ads";
      return;
    }
    const url = new URL(location.href);
    let index = Math.max(0, ads.findIndex(ad => ad.id === url.searchParams.get("ads")));
    function display() {
      const ad = ads[index];
      label.textContent = ad.id || "Untitled slot";
      get("ad-position").textContent = (index + 1) + " / " + ads.length;
      render(ad, true);
    }
    function move(direction) {
      index = (index + direction + ads.length) % ads.length;
      url.searchParams.set("ads", ads[index].id);
      history.replaceState(null, "", url);
      display();
    }
    previous.onclick = () => move(-1);
    next.onclick = () => move(1);
    document.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    });
    display();
  }

  return { enabled: ads.length > 0, seen, resetRun, play, preview, render };
})();
