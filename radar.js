/**
 * radar.js - 八大學習領域 (KLA) 個人學力雷達圖引擎 (語義動態歸類版)
 */
window.cysRadarChartInstance = null;

const KLA_LABELS = [
  '中國語文',
  '英國語文',
  '數學教育',
  '科學教育',
  '科技教育',
  '個人、社會與人文',
  '藝術教育',
  '體育'
];

function getStudentRadarScores() {
  try {
    const saved = localStorage.getItem(CYS_CONFIG.STORAGE_KEYS.RADAR_SCORES);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  const defaultScores = [75, 70, 82, 68, 88, 72, 60, 65];
  localStorage.setItem(CYS_CONFIG.STORAGE_KEYS.RADAR_SCORES, JSON.stringify(defaultScores));
  return defaultScores;
}

function saveStudentRadarScores(scores) {
  try {
    localStorage.setItem(CYS_CONFIG.STORAGE_KEYS.RADAR_SCORES, JSON.stringify(scores));
  } catch (e) {}
}

window.initStudentRadarChart = function() {
  const canvas = document.getElementById('studentRadarChart');
  if (!canvas) return;

  if (typeof Chart === 'undefined') {
    setTimeout(window.initStudentRadarChart, 500);
    return;
  }

  const scores = getStudentRadarScores();

  if (window.cysRadarChartInstance) {
    window.cysRadarChartInstance.data.datasets[0].data = scores;
    window.cysRadarChartInstance.update();
    return;
  }

  const ctx = canvas.getContext('2d');
  window.cysRadarChartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: KLA_LABELS,
      datasets: [{
        label: '個人自學能力指標',
        data: scores,
        backgroundColor: 'rgba(153, 27, 27, 0.2)',
        borderColor: 'rgba(153, 27, 27, 0.9)',
        borderWidth: 2.5,
        pointBackgroundColor: '#b91c1c',
        pointBorderColor: '#fff',
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        r: {
          min: 0,
          max: 100,
          ticks: { stepSize: 20, display: false },
          angleLines: { color: 'rgba(0, 0, 0, 0.08)' },
          grid: { color: 'rgba(0, 0, 0, 0.08)' },
          pointLabels: {
            font: { size: 11, weight: 'bold', family: 'sans-serif' },
            color: '#374151'
          }
        }
      },
      plugins: { legend: { display: false } }
    }
  });
};

function deduceKlaIndex(subjectStr) {
  const s = (subjectStr || '').toUpperCase();
  if (s.includes('CHI') || s.includes('中') || s.includes('語文')) return 0;
  if (s.includes('ENG') || s.includes('英')) return 1;
  if (s.includes('MATH') || s.includes('數') || s.includes('M1') || s.includes('M2')) return 2;
  if (s.includes('SCI') || s.includes('PHY') || s.includes('CHEM') || s.includes('BIO') || s.includes('理') || s.includes('化') || s.includes('生')) return 3;
  if (s.includes('ICT') || s.includes('TECH') || s.includes('CIT') || s.includes('CT') || s.includes('電腦') || s.includes('科') || s.includes('DNT') || s.includes('DAT') || s.includes('HE')) return 4;
  if (s.includes('HIST') || s.includes('GEOG') || s.includes('LS') || s.includes('CSD') || s.includes('ECON') || s.includes('BAFS') || s.includes('公') || s.includes('社') || s.includes('歷') || s.includes('地') || s.includes('經') || s.includes('商')) return 5;
  if (s.includes('VA') || s.includes('MUS') || s.includes('藝') || s.includes('美') || s.includes('音')) return 6;
  if (s.includes('PE') || s.includes('體')) return 7;
  return 4;
}

window.recordStudyActivity = function(subjectCode) {
  const targetIdx = deduceKlaIndex(subjectCode);
  const scores = getStudentRadarScores();
  scores[targetIdx] = Math.min(100, scores[targetIdx] + 2);
  saveStudentRadarScores(scores);

  if (window.cysRadarChartInstance) {
    window.cysRadarChartInstance.data.datasets[0].data = scores;
    window.cysRadarChartInstance.update();
  }
};
