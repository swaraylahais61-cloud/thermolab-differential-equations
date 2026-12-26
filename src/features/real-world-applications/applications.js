import { announceStatus, createElement } from '../../core/dom.js';
import { REAL_WORLD_APPLICATIONS } from '../../data/applications.js';

/**
 * Renders the Real-World Applications section with scientific diagrams,
 * mathematical links, practical context, and explicit model limitations.
 */
export function initApplicationsSection(engine) {
  const container = document.getElementById('applications-grid');
  if (!container) return;

  container.textContent = '';

  REAL_WORLD_APPLICATIONS.forEach((app) => {
    const loadButton = createElement('button', {
      className: 'btn btn-secondary btn-sm',
      text: 'Load Scenario in Simulator',
      attrs: { type: 'button' }
    });

    loadButton.addEventListener('click', () => {
      const { initialTemp, ambientTemp, coolingConstant, duration } = app.suggestedPreset;
      engine.updateParams({
        initialTemp,
        ambientTemp,
        coolingConstant,
        duration,
        activePresetId: null
      });
      engine.seek(10);
      announceStatus(`Loaded ${app.title} scenario into the simulator.`);
      const simSection = document.getElementById('simulator');
      simSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    const card = createElement('article', { className: 'app-card' }, [
      createElement('figure', { className: 'app-card-media' }, [
        createElement('img', {
          attrs: {
            src: app.image,
            alt: app.imageAlt,
            loading: 'lazy',
            width: 360,
            height: 200
          }
        })
      ]),
      createElement('div', { className: 'app-card-body' }, [
        createElement('div', { className: 'app-card-header' }, [
          createElement('h3', { text: app.title }),
          createElement('p', { className: 'app-card-subtitle', text: app.subtitle })
        ]),
        createElement('dl', { className: 'app-details' }, [
          createElement('dt', { text: 'How It Works' }),
          createElement('dd', { text: app.explanation }),
          createElement('dt', { text: 'Mathematical Connection' }),
          createElement('dd', { text: app.mathematicalConnection }),
          createElement('dt', { text: 'Practical Importance' }),
          createElement('dd', { text: app.practicalImportance })
        ]),
        createElement('div', { className: 'limitation-callout', attrs: { role: 'note' } }, [
          createElement('strong', { text: 'Model Limitations: ' }),
          createElement('span', { text: app.limitations })
        ]),
        createElement('div', { className: 'app-card-actions' }, [loadButton])
      ])
    ]);

    container.appendChild(card);
  });
}
