
const KEY = 'andisha_jaberkade_v2';

const defaults = {
  score: 0,
  done: [],
  name: '',
  grade: '',
  reports: [],
  team: null,
  feedbacks: []
};

let state = { ...defaults };

function normalizeState(data) {
  return {
    ...defaults,
    ...(data && typeof data === 'object' ? data : {}),
    done: Array.isArray(data?.done) ? data.done : [],
    reports: Array.isArray(data?.reports) ? data.reports : [],
    feedbacks: Array.isArray(data?.feedbacks) ? data.feedbacks : []
  };
}

try {
  const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
  state = normalizeState(saved);
} catch (e) {
  state = { ...defaults };
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    alert('فضای ذخیره‌سازی مرورگر کافی نیست. لطفاً از گزارش‌ها نسخه چاپی بگیر.');
  }

  window.state = state;

  if (typeof render === 'function') {
    render();
  }
}

function exportData() {
  try {
    const blob = new Blob(
      [JSON.stringify(state, null, 2)],
      { type: 'application/json;charset=utf-8' }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'jaberkade-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (e) {
    alert('تهیه نسخه پشتیبان انجام نشد.');
  }
}

function importData(file) {
  if (!file) return;

  const reader = new FileReader();

  reader.onload = function () {
    try {
      const imported = JSON.parse(reader.result);

      if (!imported || typeof imported !== 'object' || Array.isArray(imported)) {
        throw new Error('Invalid backup');
      }

      if (!confirm('اطلاعات فعلی با نسخه پشتیبان جایگزین شود؟')) return;

      state = normalizeState(imported);
      localStorage.setItem(KEY, JSON.stringify(state));
      window.state = state;

      alert('نسخه پشتیبان با موفقیت بازیابی شد.');

      if (typeof render === 'function') render();

    } catch (e) {
      alert('فایل پشتیبان معتبر نیست یا قابل بازیابی نیست.');
    }
  };

  reader.onerror = function () {
    alert('خواندن فایل با خطا روبه‌رو شد.');
  };

  reader.readAsText(file, 'UTF-8');
}

function resetProgress() {
  if (!confirm('آیا مطمئنی می‌خواهی همه پیشرفت این دستگاه پاک شود؟')) {
    return;
  }

  state = { ...defaults, done: [], reports: [], feedbacks: [] };

  try {
    localStorage.removeItem(KEY);
  } catch (e) {}

  window.state = state;

  if (typeof render === 'function') {
    render();
  }
}

window.KEY = KEY;
window.defaults = defaults;
window.state = state;
window.persist = persist;
window.exportData = exportData;
window.importData = importData;
window.resetProgress = resetProgress;
