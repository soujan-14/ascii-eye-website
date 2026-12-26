(() => {
  const form = document.getElementById("guessForm");
  const input = document.getElementById("guess");
  const feedback = document.getElementById("feedback");
  const welcome = document.getElementById("welcome");
  const reveal = document.getElementById("reveal");
  const giftStage = document.getElementById("giftStage");
  const giftLid = document.getElementById("giftLid");
  const revealDetails = document.getElementById("revealDetails");
  const letterSection = document.getElementById("letterSection");
  const envelope = document.getElementById("envelope");
  const envelopeFlap = document.getElementById("envelopeFlap");
  const letterCard = document.getElementById("letterCard");
  const letterButton = document.getElementById("letterButton");
  const video = document.getElementById("asciiVideo");
  const videoSection = document.getElementById("videoSection");
  const videoError = document.getElementById("videoError");
  const music = document.getElementById("christmasMusic");
  const musicToggle = document.getElementById("musicToggle");
  const musicLabel = document.getElementById("musicLabel");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let santaRevealed = false;
  let sequenceRunning = false;

  const pause = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  function waitForAnimation(el, expectedName, fallbackMs) {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        el.removeEventListener("animationend", onEnd);
        resolve();
      };
      const onEnd = (event) => {
        if (event.target === el && (!expectedName || event.animationName === expectedName)) {
          finish();
        }
      };
      el.addEventListener("animationend", onEnd);
      window.setTimeout(finish, fallbackMs);
    });
  }

  function waitForTransition(el, propertyName, fallbackMs) {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        el.removeEventListener("transitionend", onEnd);
        resolve();
      };
      const onEnd = (event) => {
        if (event.target === el && (!propertyName || event.propertyName === propertyName)) {
          finish();
        }
      };
      el.addEventListener("transitionend", onEnd);
      window.setTimeout(finish, fallbackMs);
    });
  }

  async function playVideo() {
    if (!santaRevealed || !video) return;
    video.muted = true; // Muted autoplay is the most widely supported browser option.
    video.playsInline = true;
    try {
      await video.play();
      console.info("Video playing:", {
        currentSrc: video.currentSrc,
        readyState: video.readyState,
        error: video.error
      });
    } catch (error) {
      console.warn("Video autoplay was blocked or failed:", error, {
        currentSrc: video.currentSrc,
        readyState: video.readyState,
        error: video.error
      });
    }
  }

  // Ensure the video does not play before the Secret Santa reveal.
  if (video && !video.paused) {
    video.pause();
  }

  function showVideoSection() {
    videoSection.classList.remove("hidden");
    santaRevealed = true;
    sequenceRunning = false;
    // Keep the same working video asset; reload it only after the reveal.
    video.load();
    playVideo();
  }

  async function runRevealSequence() {
    sequenceRunning = true;
    feedback.textContent = "";
    welcome.classList.add("hidden");
    reveal.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });

    if (reducedMotion) {
      giftStage.classList.add("is-open");
      revealDetails.classList.add("is-revealed");
      letterSection.classList.remove("hidden");
      envelope.classList.add("is-unfolded");
      showVideoSection();
      return;
    }

    // B. Brief pause so the visitor clearly sees the closed gift box first.
    await pause(600);

    // C & D. Bow bounces away, lid lifts open, golden glow & sparkle/heart particles emerge.
    giftStage.classList.add("is-opening");
    await waitForAnimation(giftLid, "lidLiftOpen", 1300);
    giftStage.classList.remove("is-opening");
    giftStage.classList.add("is-open");

    // E. Reveal "Your Secret Santa is...", SOUJAN letter-by-letter, and sweet messages.
    revealDetails.classList.add("is-revealed");
    await waitForAnimation(letterButton, "fadeSlideUp", 2250);

    // F. Drop the cream-coloured envelope in from above.
    letterSection.classList.remove("hidden");
    // Force layout flush so the CSS animation starts cleanly after unhiding.
    void envelope.offsetWidth;
    envelope.classList.add("is-dropping");
    await waitForAnimation(envelope, "envelopeDrop", 1150);

    // G. Open the envelope flap, then slide up & unfold the letter.
    envelope.classList.remove("is-dropping");
    envelope.classList.add("is-opening");
    await waitForTransition(envelopeFlap, "transform", 850);

    envelope.classList.add("is-unfolding");
    await waitForAnimation(letterCard, "letterUnfold", 1100);
    envelope.classList.remove("is-opening", "is-unfolding");
    envelope.classList.add("is-unfolded");

    // H. Make the ASCII eye video section available and start playback.
    showVideoSection();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (santaRevealed || sequenceRunning) return;
    if (input.value.trim().toLowerCase() === "soujan") {
      runRevealSequence();
    } else {
      feedback.textContent = "Not quite… take another guess. ✧";
      input.select();
    }
  });

  letterButton.addEventListener("click", () => {
    if (!letterSection.classList.contains("hidden")) {
      letterSection.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  const videoObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && santaRevealed) playVideo();
    }
  }, { threshold: 0.2 });
  videoObserver.observe(videoSection);

  video.addEventListener("loadedmetadata", () => {
    console.info("Video loadedmetadata:", {
      currentSrc: video.currentSrc,
      readyState: video.readyState,
      error: video.error
    });
  });

  video.addEventListener("canplay", () => {
    videoError.classList.add("hidden");
    console.info("Video canplay:", {
      currentSrc: video.currentSrc,
      readyState: video.readyState,
      error: video.error
    });
  });

  video.addEventListener("error", () => {
    videoError.classList.remove("hidden");
    console.error("Video error:", {
      currentSrc: video.currentSrc,
      readyState: video.readyState,
      error: video.error
    });
  });

  music.addEventListener("canplay", () => {
    console.info("Audio canplay:", {
      currentSrc: music.currentSrc,
      readyState: music.readyState,
      error: music.error
    });
    if (music.paused && musicLabel.textContent === "Music unavailable") {
      musicLabel.textContent = "Play music";
    }
  });

  music.addEventListener("error", () => {
    console.error("Audio error:", {
      currentSrc: music.currentSrc,
      readyState: music.readyState,
      error: music.error
    });
    musicToggle.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Music unavailable";
  });

  musicToggle.addEventListener("click", async () => {
    if (music.paused) {
      try {
        await music.play();
        musicToggle.setAttribute("aria-pressed", "true");
        musicLabel.textContent = "Pause music";
      } catch (error) {
        musicToggle.setAttribute("aria-pressed", "false");
        musicLabel.textContent = "Music unavailable";
        console.error("Audio playback failed:", error, {
          currentSrc: music.currentSrc,
          readyState: music.readyState,
          error: music.error
        });
      }
    } else {
      music.pause();
      musicToggle.setAttribute("aria-pressed", "false");
      musicLabel.textContent = "Play music";
    }
  });

  // Lightweight continuous snowfall; canvas scales with device pixel ratio.
  const canvas = document.getElementById("snow");
  const ctx = canvas.getContext("2d");
  let flakes = [];
  let width = 0, height = 0, dpr = 1;

  function resizeSnow() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(100, Math.max(32, Math.floor(width / 10)));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      r: Math.random() * 2.1 + .5, speed: Math.random() * .65 + .25,
      drift: (Math.random() - .5) * .35, alpha: Math.random() * .55 + .2
    }));
  }
  function snowFrame() {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,248,231,${f.alpha})`;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      f.y += f.speed; f.x += f.drift;
      if (f.y > height + 5) { f.y = -5; f.x = Math.random() * width; }
      if (f.x < -5) f.x = width + 5;
      if (f.x > width + 5) f.x = -5;
    }
    if (!reducedMotion) requestAnimationFrame(snowFrame);
  }
  resizeSnow();
  snowFrame();
  window.addEventListener("resize", resizeSnow, { passive: true });
})();
