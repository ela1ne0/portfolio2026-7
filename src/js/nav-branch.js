// Nav branch: adds a "writing" stop that branches off the play stop.
// The branch stays hidden until you hover (or tab to) play, and is always shown
// on the writing page. It's added here rather than in each page's nav markup,
// and kept out of .train-nav__stops so the pages' fill scripts (which count
// those stops) aren't affected.
(function () {
  const nav = document.getElementById('main-nav');
  const track = nav && nav.querySelector('.train-nav__track');
  if (!track) return;
  const playStop = [...track.querySelectorAll('.train-nav__stops > .train-nav__stop')]
    .find((li) => /\/play(\.html)?$/.test(li.querySelector('a')?.getAttribute('href') || ''));
  if (!playStop) return;
  const playLink = playStop.querySelector('a');
  const playDot = playStop.querySelector('.train-nav__dot');
  const onWriting = /\/writing(\.html)?\/?$/.test(location.pathname);

  const DROP = 22;     // how far the branch falls below the main line (px); shallow enough that the
                       // writing stop stays inside the nav, above its bottom line
  const RUN = 70;      // horizontal run after the drop (px), shortened on narrow windows
  const MIN_RUN = 36;
  const JUNCTION = 20; // the branch leaves the main line this far right of the play dot,
                       // so the diagonal clears the "play" label
  const EDGE = 16;     // keep the "writing" label at least this far from the window edge
  const DOT = 18;      // stop dot size, as in layout.css

  // ── build it ──
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'nav-branch');
  svg.setAttribute('aria-hidden', 'true');
  const path = (cls) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', cls); svg.appendChild(p); return p; };
  const base = path('nav-branch__base'), fill = path('nav-branch__fill'), hit = path('nav-branch__hit');
  track.insertBefore(svg, track.querySelector('.train-nav__stops'));

  const stop = document.createElement('div');
  stop.className = 'nav-branch-stop';
  stop.innerHTML = '<a href="/writing.html"><span class="nav-branch-stop__dot"></span><span class="nav-branch-stop__label">writing</span></a>';
  track.appendChild(stop);
  const link = stop.querySelector('a');
  if (onWriting) { nav.classList.add('branch-pinned'); stop.classList.add('is-active'); link.setAttribute('aria-current', 'page'); }

  // ── place it ──
  let len = 0, hovering = false, travelled = false, closeTimer = null, closing = false;
  function centre(el) {
    const t = track.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - t.left, y: r.top + r.height / 2 - t.top };
  }
  function layout() {
    const p = centre(playDot);
    const j = p.x + JUNCTION;
    // the label sits to the right of the dot (a branch-line label), so the stop's whole width
    // extends right of the branch end
    const room = track.clientWidth - EDGE - (stop.offsetWidth - DOT / 2) - (j + DROP);
    const run = Math.max(MIN_RUN, Math.min(RUN, room));
    const end = { x: j + DROP + run, y: p.y + DROP };
    const d = `M ${p.x} ${p.y} L ${j} ${p.y} L ${j + DROP} ${end.y} L ${end.x} ${end.y}`;
    [base, fill, hit].forEach((el) => el.setAttribute('d', d));
    len = fill.getTotalLength();
    base.style.strokeDasharray = fill.style.strokeDasharray = len;
    stop.style.left = (end.x - DOT / 2) + 'px';   // dot centre on the end of the branch
    stop.style.top = (end.y - DOT / 2) + 'px';
    // re-measuring shouldn't animate the line, only opening/closing should
    base.style.transition = fill.style.transition = 'none';
    sync();
    void svg.getBoundingClientRect();
    base.style.transition = fill.style.transition = '';
  }
  function sync() {
    const open = hovering || onWriting;
    nav.classList.toggle('branch-open', open);
    base.style.strokeDashoffset = open ? 0 : len;
    fill.style.strokeDashoffset = onWriting && travelled ? 0 : len;
  }

  // ── hover / keyboard reveal ──
  function openBranch() { clearTimeout(closeTimer); closing = false; if (!hovering) { hovering = true; sync(); } }
  function closeBranch() {                                   // after a short grace period, so a wobbly path still makes it
    if (closing) return;
    closing = true;
    closeTimer = setTimeout(() => { closing = false; hovering = false; sync(); }, 400);
  }
  // While it's open, the branch stays open as long as the pointer is anywhere in the corridor from
  // the play stop to the writing stop: the play stop itself, plus the box the branch and the writing
  // stop sit in. (Listening on the elements alone wasn't enough: the nav's other stops sit on top of
  // the branch's invisible hover strip, so crossing them counted as leaving and the branch closed.)
  function inCorridor(x, y) {
    const pad = 12, a = playStop.getBoundingClientRect(), d = playDot.getBoundingClientRect(), s = stop.getBoundingClientRect();
    const inPlay = x >= a.left - pad && x <= a.right + pad && y >= a.top - pad && y <= a.bottom + pad;
    const inBranch = x >= d.left - pad && x <= s.right + pad && y >= Math.min(d.top, s.top) - pad && y <= Math.max(a.bottom, s.bottom) + pad;
    return inPlay || inBranch;
  }
  document.addEventListener('pointermove', (e) => {
    if (!hovering || e.pointerType === 'touch') return;
    if (inCorridor(e.clientX, e.clientY)) openBranch(); else closeBranch();
  }, { passive: true });
  [playLink, stop, hit].forEach((el) => {
    el.addEventListener('mouseenter', openBranch);
    el.addEventListener('mouseleave', closeBranch);
  });
  [playStop, stop].forEach((el) => {
    el.addEventListener('focusin', openBranch);
    el.addEventListener('focusout', closeBranch);
  });
  // the custom cursor's ring only knows about links that existed when it loaded
  const ring = document.getElementById('cur-ring');
  if (ring) {
    link.addEventListener('mouseenter', () => ring.classList.add('show'));
    link.addEventListener('mouseleave', () => ring.classList.remove('show'));
  }

  window.addEventListener('resize', layout);
  layout();
  document.fonts?.ready.then(layout);
  // on the writing page the main line fills up to play first, then the branch fills in
  if (onWriting) setTimeout(() => { travelled = true; sync(); }, 850);
})();
