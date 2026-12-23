export const LOGICAL_WIDTH = 800;
export const LOGICAL_HEIGHT = 450;

export function setupDisplay(canvas, ctx, gameContainer, stageFrame) {
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const rotateOverlay = document.getElementById('rotate-overlay');
  const dismissRotateBtn = document.getElementById('dismiss-rotate');
  let rotateDismissed = false;

  const getFsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;

  function syncOrientation() {
    const isPortraitNarrow = window.innerHeight > window.innerWidth && window.innerWidth < 680;
    rotateOverlay.classList.toggle('show', isPortraitNarrow && !rotateDismissed && stageFrame.clientWidth > 0);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    syncOrientation();
  }

  async function toggleFullscreen() {
    try {
      if (getFsEl()) {
        await (document.exitFullscreen?.() || document.webkitExitFullscreen?.());
        return;
      }
      if (gameContainer.requestFullscreen) await gameContainer.requestFullscreen({ navigationUI: 'hide' });
      else if (gameContainer.webkitRequestFullscreen) gameContainer.webkitRequestFullscreen();
      try { await screen.orientation?.lock?.('landscape'); } catch (_) {}
    } catch (_) {
      resize();
    }
  }

  btnFullscreen.addEventListener('click', toggleFullscreen);
  dismissRotateBtn.addEventListener('click', () => { rotateDismissed = true; syncOrientation(); });
  document.addEventListener('fullscreenchange', () => {
    btnFullscreen.textContent = getFsEl() ? 'EXIT FULL' : 'FULLSCREEN';
    resize();
  });
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 120));

  resize();
  return { toggleFullscreen };
}