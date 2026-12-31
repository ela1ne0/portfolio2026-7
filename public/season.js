// Winter → spring switch. Loaded as a plain (blocking) script in <head> so the
// class lands before the page paints: no flash of snow after spring starts.
// From the first day of spring 2027 (Mar 20, visitor's local time) the snow goes
// away: the falling flakes in the sidebar and the homepage's third panel, and the
// snow piles on the sidebar city (swapped for the plain drawing). The styles that
// do the hiding live in src/css/sidebar-snow.css under html.no-snow.
(function () {
  var SPRING = new Date(2027, 2, 20);           // months count from 0, so 2 = March
  if (new Date() < SPRING) return;
  document.documentElement.classList.add('no-snow');
  function swap() {
    var imgs = document.querySelectorAll('img.city-block');
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].getAttribute('src') === '/city-buildings.png') imgs[i].setAttribute('src', '/city-buildings-plain.png');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', swap); else swap();
})();
