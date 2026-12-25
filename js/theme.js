// Dark / light switch. The saved choice is applied by a tiny inline script in <head> (no flash);
// this wires up the footer switch.
(() => {
  const root = document.documentElement;
  const btn = document.getElementById('theme-switch');
  if (!btn) return;
  const sync = () => btn.setAttribute('aria-checked', root.dataset.theme === 'dark');
  sync();
  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    sync();
  });
})();
