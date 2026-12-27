/*! Serupa v__VERSION__ by Diki · theme.js */
/* Serupa theme: picks the theme for a page and keeps it in step with the visitor's light/dark setting.
   Optional and standalone (no React). Load it in <head>, before the stylesheets, so the first paint
   already has the right theme:

     <html data-brand="blue" data-mode="auto">
     <script src="node_modules/@diki-stwn/serupa-ds/dist/theme.js">   and the closing script tag

   Or paste this file's text into an inline script in <head> (with a nonce under a strict Content Security
   Policy), which saves a request: a server-rendered page then never flashes the wrong theme. So this file
   never contains a closing script tag or an HTML comment opener, either of which would end or break it.

   data-brand  blue | red | orange | amber | yellow | lime | green | emerald | teal | cyan | sky | indigo | violet | purple | fuchsia | pink | rose  (default: blue)
                 tokens.css has blue; load brands/<brand>.css for each other brand the page offers (17.0.0)
   data-brands your own brands (serupa-brand), such as "acme"
   data-mode   auto | light | dark             (default: auto = follow the operating system)
   A page with only data-theme="violet-dark" (no data-brand or data-mode) keeps that theme as its default.
   It sets data-theme (e.g. "blue-dark"), which tokens.css reads. A choice made with
   Serupa.theme.set() is remembered in this browser; without the script, set data-theme yourself.

   API (window.Serupa.theme):
     get()                       -> { brand, mode, theme }   mode is what was asked for (auto/light/dark)
     set({ brand?, mode? })      change and remember the choice
     reset()                     forget the choice and go back to the page's data-brand / data-mode
     onChange(fn)                fn({ brand, mode, theme }) after every change; returns an unsubscribe function */
(function () {
  // Loaded twice (inline and as a file): the first copy runs the page.
  if (window.Serupa && window.Serupa.theme) return;
  var BRANDS = ['blue', 'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'], MODES = ['auto', 'light', 'dark'], KEY = 'serupa-theme';
  var root = document.documentElement;
  BRANDS = BRANDS.concat((root.getAttribute('data-brands') || '').match(/[a-z][a-z0-9]*/g) || []);
  var own = !root.hasAttribute('data-brand') && !root.hasAttribute('data-mode') && /^([a-z][a-z0-9]*)-(light|dark)$/.exec(root.getAttribute('data-theme') || '');
  var page = own && BRANDS.indexOf(own[1]) >= 0 ? { brand: own[1], mode: own[2] }
    : { brand: pick(root.getAttribute('data-brand'), BRANDS, 'blue'), mode: pick(root.getAttribute('data-mode'), MODES, 'auto') };
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var listeners = [];
  var state = Object.assign({}, page, load());

  function pick(v, list, fallback) { return list.indexOf(v) >= 0 ? v : fallback; }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var s = JSON.parse(raw || 'null');
      if (!s) return {};
      var o = {};
      if (BRANDS.indexOf(s.brand) >= 0) o.brand = s.brand;
      if (MODES.indexOf(s.mode) >= 0) o.mode = s.mode;
      return o;
    } catch (e) { return {}; }   // storage blocked: the page's defaults
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ brand: state.brand, mode: state.mode })); } catch (e) {} }
  function resolved() { return state.mode === 'auto' ? (media && media.matches ? 'dark' : 'light') : state.mode; }
  function info() { return { brand: state.brand, mode: state.mode, theme: state.brand + '-' + resolved() }; }
  // <meta name="theme-color"> (a phone's bars) is the body's fill (bg), or the token value before the CSS; a page's own stays.
  // <meta name="color-scheme"> is the mode it shows, so a dark page's canvas (and its scrollbars and form controls) is
  // dark from the first paint, before tokens.css sets color-scheme; a page's own stays (dark-mode guide).
  var tint, scheme;
  function chrome() {
    if (scheme !== false) {
      if (!scheme) scheme = document.querySelector('meta[name="color-scheme"]') ? false : document.head.appendChild(document.createElement('meta'));
      if (scheme) { scheme.name = 'color-scheme'; scheme.content = resolved(); }
    }
    if (!tint) {
      if (document.querySelector('meta[name="theme-color"]')) return;
      tint = document.head.appendChild(document.createElement('meta'));
      tint.name = 'theme-color';
    }
    var b = document.body ? getComputedStyle(document.body).backgroundColor : '';
    tint.content = /\d/.test(b) && !/, 0\)$/.test(b) ? b : resolved() === 'dark' ? '#09090b' : '#fff';
  }
  // After the first paint a switch crossfades the page at once (a View Transition, type "serupa-theme").
  // slow: a crossfade took the page too long to start (a slow phone, a long page), so the next switch is made at once:
  // the browser draws the page twice for one, and a 4x slowed phone waited a second on a long docs page.
  var shown = false, mine = null, heard = null, slow = false;
  function apply(always) {
    var i = info();
    if (root.getAttribute('data-theme') === i.theme && !always) return chrome();
    function go() {
      // The newest choice (a switch skips the crossfade before it); onChange hears each choice (theme and mode) once.
      i = info();
      // A choice already heard isn't told again: set({}) with nothing new calls no onChange.
      if (root.getAttribute('data-theme') === i.theme && (!always || heard === i.theme + ':' + i.mode)) return chrome();
      heard = i.theme + ':' + i.mode;
      root.setAttribute('data-theme', i.theme);
      root.getAnimations({ subtree: true }).forEach(function (a) { if (/color|shadow|fill|stroke/.test(a.transitionProperty)) a.finish(); });
      chrome();
      listeners.slice().forEach(function (fn) { try { fn(i); } catch (e) { if (window.console) console.error(e); } });
    }
    // At once, too, during the app's own View Transition, which a new one would skip.
    var other = document.activeViewTransition && document.activeViewTransition !== mine;
    if (!shown || slow || !document.startViewTransition || document.hidden || other || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || root.matches('[data-motion="reduce"]')) return go();
    var asked = Date.now(), vt, update = function () { if (Date.now() - asked > 150) slow = true; go(); };
    try { vt = document.startViewTransition({ update: update, types: ['serupa-theme'] }); } catch (e) { vt = document.startViewTransition(update); }
    mine = vt;
    // A skipped crossfade rejects its promises: expected, not an error.
    var no = function () {};
    vt.ready.catch(no); vt.updateCallbackDone.catch(no);
    vt.finished.then(function () { if (mine === vt) mine = null; }, no);
  }

  if (media) {
    var onScheme = function () { if (state.mode === 'auto') apply(); };
    if (media.addEventListener) media.addEventListener('change', onScheme); else if (media.addListener) media.addListener(onScheme);
  }
  // Another tab changed the choice, or cleared storage (key null): follow it. Back from the back/forward cache, that
  // storage event may not have reached this page (browsers differ): read the choice again.
  function follow(e) {
    var was = state.brand + state.mode;
    state = Object.assign({}, page, load());
    if (e.type === 'storage' || was !== state.brand + state.mode) apply(true);
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) follow(e); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) follow(e); });

  var api = {
    get: info,
    set: function (o) {
      o = o || {};
      // '' puts one back to the page's own.
      if (o.brand != null) state.brand = o.brand === '' ? page.brand : pick(o.brand, BRANDS, state.brand);
      if (o.mode != null) state.mode = o.mode === '' ? page.mode : pick(o.mode, MODES, state.mode);
      save(); apply(true);
      return info();
    },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} state = Object.assign({}, page); apply(true); return info(); },
    onChange: function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; }
  };
  window.addEventListener('load', function () { shown = true; chrome(); });
  window.Serupa = window.Serupa || {};
  window.Serupa.theme = api;
  if (!window.Serupa.version) window.Serupa.version = '__VERSION__';
  apply();
})();
