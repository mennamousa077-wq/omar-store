import { showToast } from "./state.js";

/**
 * Play a short POS scanner beep using Web Audio API.
 */
export function playScanBeep(success = true) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(success ? 1200 : 420, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.13);
  } catch {
    // Ignore audio context restrictions
  }
}

/**
 * Global USB/Bluetooth keyboard-wedge barcode scanner listener.
 * Captures rapid keystrokes ending with Enter when user is not typing in a form field.
 */
export function initHardwareScannerListener(onScan) {
  let buffer = "";
  let lastKeyTime = 0;

  document.addEventListener("keydown", (e) => {
    const activeTag = document.activeElement?.tagName?.toLowerCase();
    const isTypingInField =
      activeTag === "input" || activeTag === "textarea" || activeTag === "select";

    // If typing inside an input/textarea/select, let normal form submit handle it
    if (isTypingInField) return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    const now = Date.now();
    if (now - lastKeyTime > 120) {
      buffer = "";
    }
    lastKeyTime = now;

    if (e.key === "Enter") {
      if (buffer.length >= 3) {
        e.preventDefault();
        const code = buffer.trim();
        buffer = "";
        playScanBeep(true);
        onScan(code);
      } else {
        buffer = "";
      }
      return;
    }

    if (e.key.length === 1) {
      buffer += e.key;
    }
  });
}

let activeScanner = null;

export async function stopCameraScanner() {
  if (activeScanner) {
    try {
      if (activeScanner.isScanning) {
        await activeScanner.stop();
      }
      activeScanner.clear();
    } catch {
      // Ignore cleanup errors
    }
    activeScanner = null;
  }
  const overlay = document.getElementById("camera-scanner-overlay");
  if (overlay) overlay.remove();
}

/**
 * Open a live camera barcode scanner overlay and invoke onDetected(code) on scan.
 */
export async function openCameraScanner(onDetected) {
  await stopCameraScanner();

  if (typeof window.Html5Qrcode === "undefined") {
    showToast("مكتبة الكاميرا غير محملة، تأكد من الاتصال بالإنترنت", "error");
    return;
  }

  const overlay = document.createElement("div");
  overlay.id = "camera-scanner-overlay";
  overlay.className =
    "fixed inset-0 z-[60] bg-navy-deep/80 flex items-center justify-center p-gutter-md";
  overlay.innerHTML = `
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-2xl w-full max-w-md overflow-hidden modal-enter">
      <header class="px-gutter-lg py-gutter-md bg-navy-deep text-light-inverse-on-surface flex items-center justify-between">
        <div class="flex items-center gap-gutter-xs">
          <span class="material-symbols-outlined text-royal-blue-bright">photo_camera</span>
          <h3 class="font-headline text-title-lg">مسح الباركود بالكاميرا</h3>
        </div>
        <button type="button" id="close-camera-scanner" class="w-8 h-8 rounded flex items-center justify-center hover:bg-navy-surface" aria-label="إغلاق">
          <span class="material-symbols-outlined text-[20px]">close</span>
        </button>
      </header>
      <div class="p-gutter-md flex flex-col gap-gutter-sm">
        <div id="camera-reader-box" class="w-full rounded overflow-hidden bg-navy-deep min-h-[260px]"></div>
        <p class="font-body text-body-md text-light-on-surface-variant text-center">
          وجّه الكاميرا نحو الباركود ليتم قراءته تلقائياً
        </p>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.getElementById("close-camera-scanner").addEventListener("click", stopCameraScanner);

  try {
    activeScanner = new window.Html5Qrcode("camera-reader-box");
    await activeScanner.start(
      { facingMode: "environment" },
      { fps: 12, qrbox: { width: 250, height: 150 } },
      async (decodedText) => {
        playScanBeep(true);
        await stopCameraScanner();
        onDetected(decodedText);
      },
      () => {
        // Ignore per-frame scan misses
      }
    );
  } catch (err) {
    console.warn("Camera start error:", err);
    await stopCameraScanner();
    showToast("تعذر فتح الكاميرا — تأكد من منح إذن الكاميرا للمتصفح", "error");
  }
}
