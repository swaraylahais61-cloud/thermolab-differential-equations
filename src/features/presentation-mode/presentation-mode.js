import { announceStatus } from '../../core/dom.js';

/**
 * Classroom-friendly Presentation Mode with larger typography, expanded graph,
 * simplified navigation, visible equation panel, and optional browser fullscreen.
 */
export function initPresentationMode(chartApi) {
  const toggleBtn = document.getElementById('btn-presentation-mode');
  const exitBtn = document.getElementById('btn-exit-presentation');
  const fullscreenBtn = document.getElementById('btn-toggle-fullscreen');
  const banner = document.getElementById('presentation-banner');

  let isActive = false;

  function applyState(nextActive) {
    isActive = Boolean(nextActive);
    document.body.classList.toggle('presentation-mode', isActive);

    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isActive));
      toggleBtn.textContent = isActive ? 'Exit Presentation' : 'Presentation Mode';
    }

    if (banner) {
      banner.hidden = !isActive;
    }

    if (chartApi && typeof chartApi.setPresentationScale === 'function') {
      // Allow CSS layout transition to apply before recalculating canvas dimensions.
      window.requestAnimationFrame(() => {
        chartApi.setPresentationScale(isActive);
      });
    }

    if (isActive) {
      document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      announceStatus('Presentation mode enabled. Press Escape to exit.');
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      announceStatus('Presentation mode disabled.');
    }
  }

  toggleBtn?.addEventListener('click', () => applyState(!isActive));
  exitBtn?.addEventListener('click', () => applyState(false));

  fullscreenBtn?.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  document.addEventListener('keydown', (event) => {
    const tag = event.target?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (event.key === 'Escape' && isActive) {
      applyState(false);
    } else if (!isTyping && event.shiftKey && event.key.toLowerCase() === 'p') {
      applyState(!isActive);
    }
  });

  return {
    enable: () => applyState(true),
    disable: () => applyState(false),
    isEnabled: () => isActive
  };
}
