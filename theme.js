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
    const html = document.documentElement;
    const swap = () => {
      // Change every color at once: no element trails behind on its own color transition.
      html.classList.add('swapping');
      html.dataset.theme = t;
      paint();
      getComputedStyle(html).color; // apply the new theme before transitions come back
      html.classList.remove('swapping');
    };
    // Reveal the new theme from the button where View Transitions exist; instant otherwise.
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) swap();
    else {
      const r = btn.getBoundingClientRect(), root = document.documentElement.style;
      root.setProperty('--vt-x', r.left + r.width / 2 + 'px');
      root.setProperty('--vt-y', r.top + r.height / 2 + 'px');
      document.startViewTransition(swap);
    }
    localStorage.setItem('spite:theme', t);
  };
  paint();
});
