const htmlTa = document.getElementById('html');
const cssTa = document.getElementById('css');
const frame = document.getElementById('frame');
const runBtn = document.getElementById('runBtn');
const autoRun = document.getElementById('autoRun');
const downloadBtn = document.getElementById('downloadBtn');
const shareBtn = document.getElementById('shareBtn');
const resetBtn = document.getElementById('resetBtn');

const STORAGE_KEY = 'runner_html_css_only_v1';

// Build preview document
function buildDoc() {
  const rawHtml = htmlTa.value || '';
  const css = cssTa.value || '';
  return `<!doctype html>
<html><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${css}\nhtml,body{min-height:100%;margin:0;padding:12px;background:#fff;color:#111;font-family:system-ui}</style>
</head><body>
${rawHtml}
</body></html>`;
}

// Run preview
function run() {
  const doc = buildDoc();
  frame.setAttribute('sandbox', 'allow-forms allow-same-origin');
  frame.srcdoc = doc;
  save();
}

// Save to localStorage
function save() {
  const payload = { html: htmlTa.value, css: cssTa.value };
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(payload)); } catch (e) { }
}

// Load from localStorage
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      htmlTa.value = d.html || htmlTa.value;
      cssTa.value = d.css || cssTa.value;
    }
  } catch (e) { }
}

// Debounce
function debounce(fn, wait = 350) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), wait); }; }
const maybeRun = debounce(() => { if (autoRun.checked) run(); }, 300);

// Event listeners
htmlTa.addEventListener('input', maybeRun);
cssTa.addEventListener('input', maybeRun);
runBtn.addEventListener('click', run);

downloadBtn.addEventListener('click', () => {
  const blob = new Blob([buildDoc()], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'page.html';
  a.click();
  URL.revokeObjectURL(a.href);
});

shareBtn.addEventListener('click', () => {
  const data = { html: htmlTa.value, css: cssTa.value };
  const encoded = btoa(encodeURIComponent(JSON.stringify(data)));
  const url = location.origin + location.pathname + '#code=' + encoded;
  navigator.clipboard?.writeText(url).then(() => alert('Share link copied to clipboard'), () => prompt('Copy this link', url));
});

resetBtn.addEventListener('click', () => {
  if (confirm('Reset demo code?')) {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }
});

// Keyboard shortcut: Ctrl+Enter
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    run();
  }
});

// Load and run on start
load();
run();