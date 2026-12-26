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

  const DROP = 30;     // how far the branch falls below the main line (px)
  const RUN = 80;      // horizontal run after the drop (px), shortened on narrow windows
  const MIN_RUN = 44;
  const JUNCTION = 20; // the branch leaves the main line this far right of the play dot,
                       // so the diagonal clears the "play" label
  const EDGE = 16;     // keep the "writing" label at least this far from the window edge
  const GAP = 18;      // on the writing page: space between the label and the nav's bottom line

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
  let len = 0, hovering = false, travelled = false, closeTimer = null;
  function centre(el) {
    const t = track.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - t.left, y: r.top + r.height / 2 - t.top };
  }
  function layout() {
    const p = centre(playDot);
    const j = p.x + JUNCTION;
    const room = track.clientWidth - EDGE - stop.offsetWidth / 2 - (j + DROP);
    const run = Math.max(MIN_RUN, Math.min(RUN, room));
    const end = { x: j + DROP + run, y: p.y + DROP };
    const d = `M ${p.x} ${p.y} L ${j} ${p.y} L ${j + DROP} ${end.y} L ${end.x} ${end.y}`;
    [base, fill, hit].forEach((el) => el.setAttribute('d', d));
    len = fill.getTotalLength();
    base.style.strokeDasharray = fill.style.strokeDasharray = len;
    stop.style.left = end.x + 'px';
    stop.style.top = (end.y - 9) + 'px';   // 9 = half the 18px dot
    if (onWriting) makeRoom();
    // re-measuring shouldn't animate the line, only opening/closing should
    base.style.transition = fill.style.transition = 'none';
    sync();
    void svg.getBoundingClientRect();
    base.style.transition = fill.style.transition = '';
  }
  // on the writing page the branch is always out, so the nav grows to fit the
  // "writing" label instead of letting it hang over the nav's bottom line
  function makeRoom() {
    nav.style.paddingBottom = '';
    const cs = getComputedStyle(nav);
    const basePad = parseFloat(cs.paddingBottom), border = parseFloat(cs.borderBottomWidth) || 0;
    const contentBottom = nav.getBoundingClientRect().bottom - border - basePad;
    const labelBottom = track.getBoundingClientRect().top + stop.offsetTop + stop.offsetHeight;
    nav.style.paddingBottom = Math.max(basePad, labelBottom + GAP - contentBottom) + 'px';
  }
  function sync() {
    const open = hovering || onWriting;
    nav.classList.toggle('branch-open', open);
    base.style.strokeDashoffset = open ? 0 : len;
    fill.style.strokeDashoffset = onWriting && travelled ? 0 : len;
  }

  // ── hover / keyboard reveal ──
  function openBranch() { clearTimeout(closeTimer); hovering = true; sync(); }
  function closeBranch() { clearTimeout(closeTimer); closeTimer = setTimeout(() => { hovering = false; sync(); }, 250); }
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
