/**
 * config.js - 全域環境常數與基礎數據配置 (純淨動態版)
 */
const CYS_CONFIG = {
  // 正式生產環境 GAS 後端網址
  GAS_API_URL: "https://script.google.com/macros/s/AKfycbzsOhKYiBwWQnL_p6VAbobVFYdvBcEN1PMVWgtqrYqk_QY-teGEa9i0EduYufod0i6E/exec",

  // 學校 Google Drive 根目錄 ID
  DRIVE_ROOT_FOLDER_ID: "1yaG5yqGmnNjIjh7wPQytD1IDwdXhuOEe",

  // 預設學年度與核心管理員
  DEFAULT_ACADEMIC_YEAR: "2026-2027",
  ADMIN_EMAIL: "cyc@cys.edu.hk",

  // 本地快取鍵名
  STORAGE_KEYS: {
    ROSTER: 'cys_roster_data_v2',
    STATS: 'cys_subject_stats_2026',
    LOGGED_USER: 'cys_logged_in_user',
    RADAR_SCORES: 'cys_student_radar_scores_v1',
    QUERY_MODE: 'cys_student_query_mode_v1',
    CURRENT_YEAR: 'cys_active_academic_year'
  }
};

// 工具函式：HTML 跳脫防護
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
