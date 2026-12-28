// scroll-snap screenshot carousel inside the laptop frame; the arrows loop around
function initDemos(root = document) {
  root.querySelectorAll('.demo').forEach((demo) => {
    if (demo.dataset.ready) return;
    demo.dataset.ready = '1';
    const screen = demo.querySelector('.screen');
    const count = screen.children.length;
    const index = () => Math.round(screen.scrollLeft / screen.clientWidth);
    const go = (i) => screen.scrollTo({ left: ((i + count) % count) * screen.clientWidth, behavior: 'smooth' });
    demo.querySelectorAll('.demo-arrow').forEach((a) => a.addEventListener('click', () => go(index() + Number(a.dataset.dir))));
    screen.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index() - 1); }
    });
  });
}
window.initDemos = initDemos;
initDemos();
