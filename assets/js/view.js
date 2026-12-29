/* Switches between the full tour and the quick view. Opening the page with #quick starts in the quick view, and printing uses it too. */
{
  const root = document.documentElement, flips = [...document.querySelectorAll('[data-view]')], nav = document.querySelector('.bar .flip'), work = document.querySelector('.bar a[href="#work"]');
  const set = quick => { root.classList.toggle('quick', quick); if (quick) document.querySelectorAll('img[loading]').forEach(i => { i.loading = 'eager'; }); nav.textContent = quick ? 'Full tour' : 'Quick view'; nav.dataset.view = quick ? 'tour' : 'quick'; work.setAttribute('href', quick ? '#quick' : '#work'); Site.redraw(); };
  const go = quick => {
    const swap = () => { set(quick); scrollTo({ top: 0, behavior: 'instant' }); history.replaceState(null, '', quick ? '#quick' : location.pathname + location.search); };
    document.startViewTransition && !Site.still ? document.startViewTransition(swap) : swap();
  };
  flips.forEach(b => b.addEventListener('click', () => go(b.dataset.view === 'quick')));
  set(root.classList.contains('quick'));
  let was = false; addEventListener('beforeprint', () => { was = root.classList.contains('quick'); set(true); }); addEventListener('afterprint', () => set(was));
  // effects on or off, when the device asks for less motion
  document.querySelectorAll('[data-motion]').forEach(b => b.addEventListener('click', () => {
    const on = b.dataset.motion === 'on'; try { localStorage.setItem('motion', on ? 'on' : 'off'); } catch {}
    if (!on && root.classList.contains('still')) return root.classList.remove('offer');
    history.scrollRestoration = 'manual'; location.replace(location.pathname + (on ? '?motion' : '')); if (!on && !location.search) location.reload();
  }));
}
