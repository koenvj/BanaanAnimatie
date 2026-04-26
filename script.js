const loader = document.getElementById("loader");
const loaderVideo = document.getElementById("loaderVideo");
const app = document.getElementById("app");
const mainVideo = document.getElementById("mainVideo");
const sideMenu = document.querySelector(".side-menu");
const buttons = document.querySelectorAll(".anim-btn");
const cursor = document.getElementById("cursor");
const muteBtn = document.getElementById("muteBtn");

/* AUDIO */
const ambientSound = document.getElementById("ambientSound");
const sfxLift = document.getElementById("sfxLift");
const sfxPeel = document.getElementById("sfxPeel");
const sfxVal = document.getElementById("sfxVal");

let isPlaying = false;
let appReady = false;
let isMuted = false;
let ambientStarted = false;

/* PATHS */
const videos = {
  loader: "assets/loader.webm",
  idle: "assets/idle.webm",
  lift: "assets/lift.webm",
  peel: "assets/peel.webm",
  val: "assets/val.webm"
};

ambientSound.src = "assets/ambient.mp3";
ambientSound.loop = true;
ambientSound.volume = 0.05;

sfxLift.src = "assets/lift.mp3";
sfxPeel.src = "assets/peel.mp3";
sfxVal.src = "assets/val.mp3";

/* 🔥 FORCE START AMBIENT (BELANGRIJK) */
function startAmbient() {
  if (ambientStarted || isMuted || !appReady) return;

  ambientStarted = true;

  ambientSound.currentTime = 0;
  ambientSound.play().catch(() => {});
}

/* 👉 ALLE CLICKS = AMBIENT UNLOCK */
document.addEventListener("click", startAmbient);
document.addEventListener("touchstart", startAmbient);

/* 🔁 FIX NA SLEEP / TAB */
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    setTimeout(() => {
      if (!ambientSound.paused && !isMuted) return;
      ambientStarted = false; // reset zodat hij opnieuw kan starten
    }, 300);
  }
});

/* CURSOR */
let mouseX = 0, mouseY = 0;
let cursorX = 0, cursorY = 0;

document.addEventListener("mousemove", e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function animateCursor() {
  cursorX += (mouseX - cursorX) * 0.15;
  cursorY += (mouseY - cursorY) * 0.15;

  cursor.style.left = cursorX + "px";
  cursor.style.top = cursorY + "px";

  requestAnimationFrame(animateCursor);
}
animateCursor();

/* LOADER */
window.addEventListener("load", () => {
  loaderVideo.src = videos.loader;
  loaderVideo.play();

  loaderVideo.onended = () => {
    loaderVideo.style.transform = "scale(1.4)";
    loaderVideo.style.opacity = "0";

    setTimeout(() => {
      loader.style.opacity = "0";

      setTimeout(() => {
        loader.style.display = "none";
        app.classList.remove("hidden");

        playIdle();
        appReady = true;

        setTimeout(() => {
          sideMenu.classList.add("visible");
        }, 250);

      }, 700);
    }, 500);
  };

  buttons.forEach(btn => {
    const anim = btn.dataset.anim;
    const hoverVid = btn.querySelector(".hoverVideo");

    hoverVid.src = `assets/hover-${anim}.webm`;

    btn.addEventListener("mouseenter", () => {
      hoverVid.currentTime = 0;
      hoverVid.play();
    });

    btn.addEventListener("mouseleave", () => {
      hoverVid.pause();
      hoverVid.currentTime = 0;
    });

    btn.addEventListener("click", () => {
      startAmbient(); // 🔥 extra zekerheid
      playAnimation(anim);
    });
  });
});

/* SFX */
function playSFX(name) {
  if (isMuted) return;

  let sound;
  if (name === "lift") sound = sfxLift;
  if (name === "peel") sound = sfxPeel;
  if (name === "val") sound = sfxVal;

  if (!sound) return;

  sound.currentTime = 0;
  sound.play();
}

/* ANIMATIONS */
function playIdle() {
  mainVideo.classList.add("fade-out");

  setTimeout(() => {
    mainVideo.src = videos.idle;
    mainVideo.loop = true;
    mainVideo.play();
    mainVideo.classList.remove("fade-out");
  }, 200);
}

function playAnimation(name) {
  if (isPlaying) return;
  isPlaying = true;

  playSFX(name);

  mainVideo.classList.add("fade-out");

  setTimeout(() => {
    mainVideo.src = videos[name];
    mainVideo.loop = false;
    mainVideo.play();
    mainVideo.classList.remove("fade-out");
  }, 200);

  mainVideo.onended = () => {
    isPlaying = false;
    playIdle();
  };
}

/* MUTE */
muteBtn.addEventListener("click", () => {
  isMuted = !isMuted;

  ambientSound.muted = isMuted;
  sfxLift.muted = isMuted;
  sfxPeel.muted = isMuted;
  sfxVal.muted = isMuted;

  muteBtn.textContent = isMuted ? "🔇" : "🔊";

  if (!isMuted) {
    ambientStarted = false; // reset zodat hij weer kan starten
  }
});