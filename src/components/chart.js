import Chart from 'chart.js/auto';

/**
 * Interactive temperature-versus-time graph powered by Chart.js.
 * Renders Scenario A, ambient asymptote, live cursor point, and optional Scenario B comparison.
 */
export function initTemperatureChart(canvasId = 'temperature-chart') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) {
    return { render() {}, setPresentationScale() {} };
  }

  const ctx = canvas.getContext('2d');

  const chart = new Chart(ctx, {
    type: 'line',
    data: {
      datasets: [
        {
          label: 'Scenario A: T(t)',
          data: [],
          borderColor: '#0891B2',
          backgroundColor: 'rgba(8, 145, 178, 0.12)',
          borderWidth: 3,
          pointRadius: 0,
          pointHoverRadius: 5,
          tension: 0.25,
          fill: false
        },
        {
          label: 'Ambient Ta (Asymptote)',
          data: [],
          borderColor: '#64748B',
          borderWidth: 2,
          borderDash: [7, 5],
          pointRadius: 0,
          pointHoverRadius: 0,
          fill: false
        },
        {
          label: 'Current Time t',
          data: [],
          borderColor: '#FFFFFF',
          backgroundColor: '#EA580C',
          borderWidth: 2.5,
          pointRadius: 7,
          pointHoverRadius: 9,
          showLine: false
        },
        {
          label: 'Scenario B: Comparison',
          data: [],
          borderColor: '#EA580C',
          backgroundColor: 'rgba(234, 88, 12, 0.08)',
          borderWidth: 2.5,
          borderDash: [4, 4],
          pointRadius: 0,
          pointHoverRadius: 5,
          tension: 0.25,
          hidden: true,
          fill: false
        },
        {
          label: 'Scenario B at t',
          data: [],
          borderColor: '#FFFFFF',
          backgroundColor: '#0F2544',
          borderWidth: 2,
          pointRadius: 6,
          showLine: false,
          hidden: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: {
        mode: 'nearest',
        axis: 'x',
        intersect: false
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'start',
          labels: {
            usePointStyle: true,
            boxWidth: 10,
            color: '#0F2544',
            font: {
              family: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
              size: 12,
              weight: '600'
            },
            filter(legendItem, chartData) {
              const dataset = chartData.datasets[legendItem.datasetIndex];
              if (!dataset) return false;
              if (legendItem.text === 'Scenario B at t') return false;
              // Hide Scenario B from legend when comparison mode is turned off
              if (legendItem.datasetIndex === 3 && dataset.hidden) return false;
              return true;
            }
          }
        },
        tooltip: {
          backgroundColor: '#0F2544',
          titleColor: '#F8FAFC',
          bodyColor: '#E2E8F0',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            title(items) {
              if (!items.length) return '';
              return `Time t = ${Number(items[0].parsed.x).toFixed(1)} min`;
            },
            label(context) {
              return ` ${context.dataset.label}: ${Number(context.parsed.y).toFixed(2)} °C`;
            }
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          min: 0,
          max: 60,
          title: {
            display: true,
            text: 'Elapsed Time t (minutes)',
            color: '#0F2544',
            font: { size: 13, weight: '600' }
          },
          grid: {
            color: 'rgba(15, 37, 68, 0.08)'
          },
          ticks: {
            color: '#334155'
          }
        },
        y: {
          title: {
            display: true,
            text: 'Temperature T (°C)',
            color: '#0F2544',
            font: { size: 13, weight: '600' }
          },
          grid: {
            color: 'rgba(15, 37, 68, 0.08)'
          },
          ticks: {
            color: '#334155',
            callback(value) {
              return `${value}°C`;
            }
          }
        }
      }
    }
  });

  function render(snapshot) {
    const { state, summary, series, comparison } = snapshot;

    const curveA = series.map((point) => ({ x: point.time, y: point.temperature }));
    const ambientLine = [
      { x: 0, y: state.ambientTemp },
      { x: state.duration, y: state.ambientTemp }
    ];
    const currentPointA = [{ x: state.elapsedTime, y: summary.temperature }];

    chart.data.datasets[0].data = curveA;
    chart.data.datasets[1].data = ambientLine;
    chart.data.datasets[1].label = `Ambient Ta (${state.ambientTemp}°C)`;
    chart.data.datasets[2].data = currentPointA;

    const allTemps = [state.initialTemp, state.ambientTemp];

    if (comparison) {
      const curveB = comparison.scenarioB.series.map((p) => ({ x: p.time, y: p.temperature }));
      chart.data.datasets[3].data = curveB;
      chart.data.datasets[3].hidden = false;
      chart.data.datasets[3].label = `Scenario B (k=${state.comparisonScenario.coolingConstant})`;
      chart.data.datasets[4].data = [
        { x: state.elapsedTime, y: comparison.scenarioB.summary.temperature }
      ];
      chart.data.datasets[4].hidden = false;

      allTemps.push(state.comparisonScenario.initialTemp, state.comparisonScenario.ambientTemp);
    } else {
      chart.data.datasets[3].data = [];
      chart.data.datasets[3].hidden = true;
      chart.data.datasets[4].data = [];
      chart.data.datasets[4].hidden = true;
    }

    const minTemp = Math.min(...allTemps);
    const maxTemp = Math.max(...allTemps);
    const padding = Math.max(5, Math.ceil((maxTemp - minTemp) * 0.12));

    chart.options.scales.x.max = state.duration;
    chart.options.scales.y.suggestedMin = Math.floor(minTemp - padding);
    chart.options.scales.y.suggestedMax = Math.ceil(maxTemp + padding);

    chart.update('none');
  }

  function setPresentationScale(isPresentation) {
    const fontSize = isPresentation ? 16 : 13;
    const tickSize = isPresentation ? 14 : 12;

    chart.options.scales.x.title.font.size = fontSize;
    chart.options.scales.y.title.font.size = fontSize;
    chart.options.scales.x.ticks.font = { size: tickSize };
    chart.options.scales.y.ticks.font = { size: tickSize };
    chart.options.plugins.legend.labels.font.size = isPresentation ? 15 : 12;
    chart.data.datasets[0].borderWidth = isPresentation ? 4.5 : 3;
    chart.data.datasets[2].pointRadius = isPresentation ? 9 : 7;

    chart.resize();
    chart.update('none');
  }

  return { render, setPresentationScale };
}
