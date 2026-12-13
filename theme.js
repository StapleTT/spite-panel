// Shared light/dark theme. Loaded in <head> so the saved theme applies before first paint;
// wires any #theme button once the page is parsed.
document.documentElement.dataset.theme =
  localStorage.getItem('spite:theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('theme');
  if (!btn) return;
  const paint = () => {
    btn.firstElementChild.className = 'fa-solid fa-' + (document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon');
  };
  btn.onclick = () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    localStorage.setItem('spite:theme', t);
    paint();
  };
  paint();
});
