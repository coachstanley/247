/**
 * materials.js - Google Drive 動態教材讀取 (雙通道容錯與純淨真實目錄版)
 */
window.activeAcademicYear = localStorage.getItem(CYS_CONFIG.STORAGE_KEYS.CURRENT_YEAR) || CYS_CONFIG.DEFAULT_ACADEMIC_YEAR;

const CYS_GRADE_KEYS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', '中一', '中二', '中三', '中四', '中五', '中六', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'GRADE 1', 'GRADE 2', 'GRADE 3', 'GRADE 4', 'GRADE 5', 'GRADE 6'];

document.addEventListener('DOMContentLoaded', () => {
  initSubjectStats();
  renderSubjectStats();
  setTimeout(() => {
    loadSubjectsFromDrive();
  }, 150);
});

window.loadSubjectsFromDrive = function() {
  const gradeEl = document.getElementById('selectGrade');
  const subjectEl = document.getElementById('selectSubject');
  const syncBadge = document.getElementById('driveSyncIndicator');
  if (!gradeEl || !subjectEl) return;

  const currentGrade = gradeEl.value || 'S6';

  if (syncBadge) {
    syncBadge.className = "text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md font-medium border border-amber-200 animate-pulse";
    syncBadge.innerText = "⏳ 正在自 Drive 檢索學科...";
  }

  const requestUrl = `${CYS_CONFIG.GAS_API_URL}?_t=${Date.now()}`;

  fetch(requestUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'getSubjects',
      academicYear: window.activeAcademicYear,
      grade: currentGrade
    })
  })
  .then(res => res.json())
  .then(data => handleSubjectsResponse(data, currentGrade, syncBadge))
  .catch(err => {
    console.warn("POST 讀取學科失敗，啟動 GET 備援通道...", err);
    const getUrl = `${CYS_CONFIG.GAS_API_URL}?action=getSubjects&grade=${encodeURIComponent(currentGrade)}&academicYear=${encodeURIComponent(window.activeAcademicYear)}&_t=${Date.now()}`;
    fetch(getUrl)
      .then(res => res.json())
      .then(data => handleSubjectsResponse(data, currentGrade, syncBadge))
      .catch(getErr => {
        console.error("GET 備援亦連線失敗:", getErr);
        renderEmptySubjectOptions(currentGrade);
        if (syncBadge) {
          syncBadge.className = "text-[11px] text-red-600 bg-red-50 px-2 py-0.5 rounded-md font-medium border border-red-200";
          syncBadge.innerText = "❌ 無法連線至 Drive 教案庫";
        }
        loadTopicsFromDrive();
      });
  });
};

function handleSubjectsResponse(data, currentGrade, syncBadge) {
  const rawList = (data && data.status === 'success' && Array.isArray(data.subjects)) ? data.subjects : [];

  const validSubjects = rawList.filter(sub => {
    const code = (sub.code || '').trim().toUpperCase();
    const name = (sub.name || '').trim().toUpperCase();
    return !CYS_GRADE_KEYS.includes(code) && !CYS_GRADE_KEYS.includes(name);
  });

  if (validSubjects.length > 0) {
    renderSubjectOptions(validSubjects);
    if (syncBadge) {
      syncBadge.className = "text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-medium border border-emerald-200";
      syncBadge.innerText = `⚡ Drive 同步成功 (${validSubjects.length} 科)`;
    }
  } else {
    renderEmptySubjectOptions(currentGrade);
    if (syncBadge) {
      syncBadge.className = "text-[11px] text-gray-500 bg-gray-50 px-2 py-0.5 rounded-md font-medium border border-gray-200";
      syncBadge.innerText = `📭 Drive 尚無 ${currentGrade} 學科`;
    }
  }
  loadTopicsFromDrive();
}

function renderSubjectOptions(subjects) {
  const select = document.getElementById('selectSubject');
  if (!select) return;
  const prevValue = select.value;
  select.innerHTML = '';

  subjects.forEach(sub => {
    const opt = document.createElement('option');
    opt.value = sub.code;
    opt.innerText = sub.name.includes('-') ? sub.name : `${sub.code} - ${sub.name}`;
    select.appendChild(opt);
  });

  if (Array.from(select.options).some(o => o.value === prevValue)) {
    select.value = prevValue;
  } else {
    select.selectedIndex = 0;
  }
}

function renderEmptySubjectOptions(grade) {
  const select = document.getElementById('selectSubject');
  if (!select) return;
  select.innerHTML = `<option value="">(📭 ${grade} 雲端硬碟尚未建立學科)</option>`;
}

window.loadTopicsFromDrive = function() {
  const grade = document.getElementById('selectGrade')?.value || 'S6';
  const subject = document.getElementById('selectSubject')?.value || '';
  const classGroup = document.getElementById('selectClassGroup')?.value || 'ACD';
  const container = document.getElementById('topicCheckboxContainer');
  if (!container) return;

  if (!subject) {
    container.innerHTML = '<div class="p-2 text-gray-400 italic text-center text-xs">請先選取上方學科</div>';
    return;
  }

  container.innerHTML = '<div class="p-2 text-gray-400 italic text-center text-xs">⏳ 正在自雲端檢索課題章節...</div>';

  const requestUrl = `${CYS_CONFIG.GAS_API_URL}?_t=${Date.now()}`;

  fetch(requestUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'getTopics',
      academicYear: window.activeAcademicYear,
      grade: grade,
      subject: subject,
      classGroup: classGroup
    })
  })
  .then(res => res.json())
  .then(data => handleTopicsResponse(data, subject))
  .catch(err => {
    const getUrl = `${CYS_CONFIG.GAS_API_URL}?action=getTopics&grade=${encodeURIComponent(grade)}&subject=${encodeURIComponent(subject)}&classGroup=${encodeURIComponent(classGroup)}&academicYear=${encodeURIComponent(window.activeAcademicYear)}&_t=${Date.now()}`;
    fetch(getUrl)
      .then(res => res.json())
      .then(data => handleTopicsResponse(data, subject))
      .catch(() => renderNoTopicsFoundMessage(subject));
  });
};

function handleTopicsResponse(data, subject) {
  const rawTopics = (data && data.status === 'success' && Array.isArray(data.topics)) ? data.topics : [];

  const validTopics = rawTopics.filter(t => {
    const clean = String(t).trim().toUpperCase();
    return !CYS_GRADE_KEYS.includes(clean) && clean !== 'ACD' && clean !== 'BE' && clean !== subject.toUpperCase();
  });

  if (validTopics.length > 0) {
    renderTopicCheckboxes(validTopics);
  } else {
    renderNoTopicsFoundMessage(subject);
  }
}

function renderTopicCheckboxes(topics) {
  const container = document.getElementById('topicCheckboxContainer');
  if (!container) return;
  container.innerHTML = '';
  topics.forEach((topic, idx) => {
    const label = document.createElement('label');
    label.className = "flex items-center space-x-2 p-1.5 hover:bg-gray-50 rounded-lg cursor-pointer transition";
    label.innerHTML = `
      <input type="checkbox" name="topic" value="${escapeHtml(topic)}" ${idx === 0 ? 'checked' : ''} class="rounded text-red-900 focus:ring-red-800">
      <span class="text-gray-700">${escapeHtml(topic)}</span>
    `;
    container.appendChild(label);
  });
}

function renderNoTopicsFoundMessage(subject) {
  const container = document.getElementById('topicCheckboxContainer');
  if (!container) return;
  container.innerHTML = `
    <div class="p-3 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-center space-y-1">
      <p class="text-xs font-semibold text-gray-600">📭 目前雲端教案庫尚未上載此學科章節</p>
      <p class="text-[11px] text-gray-400">你仍可直接發問，AI 助教將以 ${escapeHtml(subject)} 全域學科知識解答。</p>
    </div>
  `;
}

function initSubjectStats() {
  const existing = localStorage.getItem(CYS_CONFIG.STORAGE_KEYS.STATS);
  if (!existing) {
    const stats = { 'ICT': 12, 'CHI': 15, 'ENG': 18, 'MATH': 20 };
    localStorage.setItem(CYS_CONFIG.STORAGE_KEYS.STATS, JSON.stringify(stats));
  }
}

window.renderSubjectStats = function() {
  const grid = document.getElementById('teacherSubjectStatsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  let statsMap = {};
  try {
    statsMap = JSON.parse(localStorage.getItem(CYS_CONFIG.STORAGE_KEYS.STATS) || '{}');
  } catch (e) {}

  const keys = Object.keys(statsMap);
  if (keys.length === 0) {
    grid.innerHTML = '<div class="col-span-4 text-center py-4 text-gray-400 text-xs">目前暫無自學紀錄數據</div>';
    return;
  }

  keys.forEach(code => {
    const count = statsMap[code] || 0;
    const card = document.createElement('div');
    card.className = "p-4 bg-gray-50/70 rounded-xl border border-gray-100 flex items-center justify-between";
    card.innerHTML = `
      <div>
        <p class="font-bold text-gray-800 text-sm">${escapeHtml(code)}</p>
        <span class="text-[11px] font-mono text-gray-400">Drive 學科</span>
      </div>
      <div class="text-right">
        <span class="text-lg font-bold text-red-900">${count}</span>
        <span class="text-xs text-gray-500 ml-0.5">人次</span>
      </div>
    `;
    grid.appendChild(card);
  });
};

window.handleAdminResetStats = function() {
  const cur = window.currentUser || {};
  if (cur.role !== 'admin' && cur.role !== 'teacher_admin' && cur.email !== 'cyc@cys.edu.hk') {
    alert("⛔ 權限不足：只有管理員可以執行全校數據重設！");
    return;
  }
  if (!confirm("⚠️ 您確定要將全校所有學科的「自學人次」全數歸零嗎？")) return;
  if (prompt("請輸入「RESET」確認重設：") !== "RESET") return;

  localStorage.setItem(CYS_CONFIG.STORAGE_KEYS.STATS, JSON.stringify({}));
  window.renderSubjectStats();
  alert("✅ 全校學科自學人次已成功歸零！");
};
