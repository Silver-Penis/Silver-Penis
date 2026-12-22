/* Sharing, politely. The phone's own share sheet when there is one, otherwise the text is copied,
   and if the browser allows neither, the text is shown so that it can be copied by hand.
   SPShare.send(text, link, {sv, btn})   Promise of 'shared', 'copied', 'shown' or 'no' (the visitor changed their mind)
   SPShare.link(path, sv)                the address to share. The Swedish one gets a preview in Swedish. */
(function () {
  const HOME = 'https://silver-penis.github.io/Silver-Penis/';
  const link = (path, sv) => HOME + (sv ? 'sv/' : '') + (path || '');
  function flash(btn, word) {
    if (!btn) return; if (btn._was == null) btn._was = btn.innerHTML;
    btn.textContent = word; clearTimeout(btn._t); btn._t = setTimeout(() => { btn.innerHTML = btn._was; btn._was = null; }, 2200);
  }
  function show(all, o) {
    const at = o.btn || document.body.lastElementChild; let b = document.getElementById('sps-box');
    if (!b) { b = document.createElement('textarea'); b.id = 'sps-box'; b.readOnly = true; b.rows = 5; b.style.cssText = 'display:block;box-sizing:border-box;width:100%;margin:10px 0;padding:10px 12px;border-radius:12px;border:2px solid #22e1ff;background:#0d0424;color:#f3eefe;font:15px/1.4 Jost,system-ui,sans-serif'; }
    b.setAttribute('aria-label', o.sv ? 'Text att kopiera' : 'Text to copy'); b.value = all;
    (at.parentNode && at.parentNode.classList && /btns|row/.test(at.parentNode.className) ? at.parentNode : at).insertAdjacentElement('afterend', b);
    b.focus(); b.select(); return 'shown';
  }
  async function send(text, url, o) {
    o = o || {}; const all = url ? text + '\n' + url : text;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ text: all }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'no'; }
    }
    try { await navigator.clipboard.writeText(all); flash(o.btn, o.sv ? 'Kopierat' : 'Copied'); return 'copied'; } catch (e) {}
    return show(all, o);
  }
  window.SPShare = { send, link };
})();
