"use strict";

const kitchen = (() => {
  const key = "soup-inspector.sound";
  const switches = document.querySelectorAll("[data-sound]");
  const Audio = window.AudioContext || window.webkitAudioContext;
  const samples = {};
  let context, master;
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== "off"; } catch {}

  function unlock() {
    if (!enabled || !Audio) return;
    try {
      if (!context) {
        context = new Audio({ latencyHint: "interactive" });
        master = context.createGain();
        master.gain.value = 0.48;
        master.connect(context.destination);
        for (const [name, data] of Object.entries(KITCHEN_SAMPLES)) {
          const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
          const pcm = new Int16Array(bytes.buffer);
          const buffer = context.createBuffer(1, pcm.length, 24000);
          buffer.copyToChannel(Float32Array.from(pcm, n => n / 32768), 0);
          samples[name] = buffer;
        }
      }
      if (context.state === "suspended" || context.state === "interrupted") {
        context.resume().catch(() => {});
      }
    } catch {
      enabled = false;
      draw();
    }
  }

  function sample(name, amount, speed = 1, delay = 0, length) {
    if (!samples[name]) return;
    const voice = context.createBufferSource();
    const volume = context.createGain();
    const start = context.currentTime + delay;
    voice.buffer = samples[name];
    voice.playbackRate.value = speed;
    volume.gain.setValueAtTime(amount, start);
    voice.connect(volume).connect(master);
    voice.start(start);
    if (length) {
      volume.gain.exponentialRampToValueAtTime(.001, start + length);
      voice.stop(start + length);
    }
  }

  function buzz(timeout) {
    const start = context.currentTime;
    const tone = context.createOscillator();
    const level = context.createGain();
    tone.type = "triangle";
    tone.frequency.setValueAtTime(timeout ? 360 : 185, start);
    tone.frequency.exponentialRampToValueAtTime(78, start + .22);
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(.23, start + .009);
    level.gain.exponentialRampToValueAtTime(.001, start + .28);
    tone.connect(level).connect(master);
    tone.start(start);
    tone.stop(start + .29);
  }

  function play(cue) {
    if (!enabled || !master || document.hidden || context.state === "closed") return;
    switch (cue) {
      case "correct":
        sample("stamp", .73);
        sample("bell", .19, .86, .095, .34);
        break;
      case "wrong":
        sample("stamp", .56, .74);
        buzz(false);
        break;
      case "timeout": buzz(true); break;
      case "warning": sample("stamp", .48, 1.65, 0, .09); break;
      case "memo":
        sample("stamp", .65, 1.4);
        sample("bell", .5, .87, .12);
        break;
      case "clear": sample("bell", .64); break;
      case "score":
        sample("stamp", .75, .93);
        sample("bell", .65, 1.05, .18);
        break;
      case "tap": sample("stamp", .43, 1.55, 0, .12); break;
    }
  }

  function draw() {
    for (const button of switches) {
      button.disabled = !Audio;
      button.setAttribute("aria-pressed", enabled && !!Audio);
      button.title = !Audio ? "Sound unavailable" : enabled ? "Mute sound" : "Enable sound";
    }
  }

  function updateVolume() {
    if (!master) return;
    master.gain.setTargetAtTime(enabled && !document.hidden ? .48 : 0, context.currentTime, .008);
  }

  for (const button of switches) {
    button.onclick = () => {
      enabled = !enabled;
      unlock();
      updateVolume();
      draw();
      try { localStorage.setItem(key, enabled ? "on" : "off"); } catch {}
      if (enabled) play("clear");
    };
  }
  document.addEventListener("visibilitychange", updateVolume);
  document.addEventListener("keydown", unlock, true);
  document.addEventListener("pointerdown", unlock, true);
  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || button.matches("[data-sound], .choices button, #answers button, #next-question")) return;
    unlock();
    play("tap");
  }, true);
  draw();
  return { play };
})();
