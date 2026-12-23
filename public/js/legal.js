(function () {
  var lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'de';
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-l]').forEach(function (el) { el.hidden = el.getAttribute('data-l') !== lang; });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
    var back = document.getElementById('back');
    if (back) { back.textContent = lang === 'en' ? '← Home' : '← Startseite'; back.href = lang === 'en' ? '/?lang=en' : '/'; }
    var u = new URL(location.href); if (lang === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
    history.replaceState(null, '', u.toString());
  }
  document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { lang = b.getAttribute('data-lang'); apply(); }); });
  apply();
})();
