(function () {
  var KEY = 'bobCameFrom';
  var SITES = [
    [/(^|\.)instagram\.com$/, 'instagram'],
    [/(^|\.)tiktok\.com$/, 'tiktok'],
    [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'facebook'],
    [/(^|\.)linktr\.ee$/, 'linktree'],
    [/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/, 'ai'],
    [/(^|\.)google\.[a-z.]+$/, 'google'],
    [/(^|\.)(bing\.com|duckduckgo\.com|yahoo\.com)$/, 'search']
  ];
  var TAGS = { instagram: 1, ig: 'instagram', tiktok: 1, facebook: 1, fb: 'facebook', linktree: 1, google: 1, event: 1, email: 1, 'chatgpt.com': 'ai' };
  function find() {
    var tag = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase();
    if (Object.prototype.hasOwnProperty.call(TAGS, tag)) { return TAGS[tag] === 1 ? tag : TAGS[tag]; }
    if (!document.referrer) { return 'direct'; }
    var host = '';
    try { host = new URL(document.referrer).hostname.toLowerCase(); } catch (e) { return 'direct'; }
    if (host === location.hostname) { return 'direct'; }
    for (var i = 0; i < SITES.length; i++) { if (SITES[i][0].test(host)) { return SITES[i][1]; } }
    return 'other_site';
  }
  var from = '';
  try { from = sessionStorage.getItem(KEY) || ''; } catch (e) {}
  if (!from) { from = find(); try { sessionStorage.setItem(KEY, from); } catch (e) {} }
  function tag(a) {
    try {
      var u = new URL(a.href);
      if (u.hostname !== 'calendly.com') { return; }
      u.searchParams.delete('fbclid');
      u.searchParams.set('utm_source', 'website');
      u.searchParams.set('utm_medium', 'web');
      u.searchParams.set('utm_campaign', 'site');
      u.searchParams.set('utm_content', 'from_' + from);
      a.href = u.toString();
    } catch (e) {}
  }
  var NAMES = { instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', linktree: 'Linktree', google: 'Google', search: 'Other search', ai: 'ChatGPT or other AI', event: 'An event code', email: 'Email', direct: 'Unknown or typed it in', other_site: 'Another website' };
  function field() {
    var form = document.getElementById('bobMsgForm');
    if (!form || form.querySelector('[name="Came from"]')) { return; }
    var i = document.createElement('input');
    i.type = 'hidden'; i.name = 'Came from'; i.value = NAMES[from] || 'Unknown or typed it in';
    form.appendChild(i);
  }
  function writeIn() {
    var pick = document.getElementById('bob-source');
    if (!pick || document.getElementById('bob-source-other')) { return; }
    var row = document.createElement('div');
    row.className = 'form-row'; row.style.display = 'none';
    row.innerHTML = '<label for="bob-source-other">Tell me more</label><input type="text" id="bob-source-other" name="Something else" maxlength="150" placeholder="How did you find me?" disabled>';
    pick.closest('.form-row').insertAdjacentElement('afterend', row);
    var box = row.querySelector('input');
    function show() {
      var on = pick.value === 'Something else';
      row.style.display = on ? '' : 'none';
      box.disabled = !on;
    }
    pick.addEventListener('change', show); show();
  }
  // Adds a website lead to the private closings page, only after the message was really sent.
  // Sends initials and a one way code for spotting repeats. The name, email and message are never sent.
  function logLead() {
    var K = 'bobLead', form = document.getElementById('bobMsgForm');
    var val = function (id) { var n = document.getElementById(id); return n && !n.disabled ? n.value.trim() : ''; };
    if (/[?&]submitted=true/.test(location.search)) {
      var d = null;
      try { d = JSON.parse(sessionStorage.getItem(K)); sessionStorage.removeItem(K); } catch (e) {}
      if (!d || !d.mail || !window.crypto || !crypto.subtle) { return; }
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(d.mail)).then(function (b) {
        var code = Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
        return fetch('https://anmatvjnskcbgsosxwol.supabase.co/functions/v1/bob-lead', { method: 'POST', keepalive: true, body: JSON.stringify({ initials: d.i, person: code, said: d.said, wrote: d.wrote, from: d.from }) });
      }).catch(function () {});
      return;
    }
    if (!form) { return; }
    form.addEventListener('submit', function () {
      try {
        var p = val('bob-name').normalize('NFD').replace(/[^A-Za-z\s]/g, '').trim().split(/\s+/).filter(Boolean);
        var i = p.length ? (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase() : 'X';
        sessionStorage.setItem(K, JSON.stringify({ i: i, mail: val('bob-email').toLowerCase(), said: val('bob-source'), wrote: val('bob-source-other'), from: from }));
      } catch (e) {}
    });
  }
  function all() { document.querySelectorAll('a[href*="calendly.com"]').forEach(tag); field(); writeIn(); logLead(); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', all); } else { all(); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="calendly.com"]');
    if (a) { tag(a); }
  }, true);
})();
