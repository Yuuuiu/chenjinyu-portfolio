// Shared native controls for the portfolio and 31-second reel.
function attachQuality(video, notify) {
  const mobile = matchMedia('(max-width: 820px), (pointer: coarse)');
  const row = document.createElement('div');
  row.className = 'playback-quality';
  row.hidden = true;
  row.innerHTML = '<span aria-live="polite"></span><select aria-label="播放清晰度"><option value="auto">自动选择</option><option value="original">原画</option><option value="720">高清 · 720P</option><option value="480">流畅 · 480P</option></select>';
  (video.closest('#modalVideoWrap') || video).after(row);
  const label = row.firstElementChild, menu = row.lastElementChild;
  let current = '', file = '', timer, pending, last = 0, stalls = [], failed = new Set(), wantsPlay = false;
  function automatic() {
    const net = navigator.connection || {};
    if (net.saveData || ['slow-2g','2g','3g'].includes(net.effectiveType) || (net.downlink > 0 && net.downlink < 2.8)) return '480';
    return mobile.matches || (net.downlink > 0 && net.downlink < 8) ? '720' : 'original';
  }
  function clear() {
    clearTimeout(timer);
    if (pending) video.removeEventListener('loadedmetadata', pending);
    pending = null;
  }
  function choose(tier, resume, at) {
    clear();
    current = tier;
    const src = tier === 'original' ? file : file.replace(/[^/]+\.mp4$/, name => 'stream01/' + name.slice(0,-4) + '-' + tier + '.mp4');
    const text = tier === 'original' ? '原画' : tier + 'P';
    label.textContent = (menu.value === 'auto' ? '自动 · ' : '当前 · ') + text;
    notify(src);
    stalls = [];
    video.src = src;
    if (at > 0 && !video.ended) {
      pending = () => { video.currentTime = Math.min(at,video.duration || at); pending = null; };
      video.addEventListener('loadedmetadata', pending, {once:true});
      video.preload = 'auto';
      video.load();
    }
    if (resume) video.play().catch(()=>{});
  }
  function lower() {
    if (!file || menu.value !== 'auto' || current === '480' || video.paused || video.seeking || video.readyState >= 3) return;
    const tier = current === 'original' && !failed.has('720') ? '720' : '480';
    if (!failed.has(tier)) choose(tier, true, video.currentTime || last);
  }
  menu.addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) e.stopPropagation(); });
  menu.onchange = () => {
    failed.clear();
    try { sessionStorage.setItem('portfolio-quality',menu.value); } catch {}
    const tier = menu.value === 'auto' ? automatic() : menu.value;
    if (tier !== current || video.error) choose(tier, !video.paused || !!video.error, video.currentTime || last);
    else label.textContent = (menu.value === 'auto' ? '自动 · ' : '当前 · ') + (tier === 'original' ? '原画' : tier + 'P');
  };
  video.addEventListener('timeupdate',()=>{ if (video.currentTime > 0 && !pending) last = video.currentTime; });
  video.addEventListener('play',()=>{wantsPlay=true;});
  video.addEventListener('pause',()=>{clearTimeout(timer);if(!video.error)wantsPlay=false;});
  video.addEventListener('playing',()=>clearTimeout(timer));
  video.addEventListener('waiting',()=>{
    if (!file || video.seeking || video.paused || menu.value !== 'auto') return;
    clearTimeout(timer);
    const now = performance.now();
    if (video.currentTime > .1) stalls = stalls.filter(t=>now-t<15000).concat(now);
    timer = setTimeout(lower, stalls.length >= 2 ? 400 : (video.currentTime ? 2100 : 5500));
  });
  video.addEventListener('error',e=>{
    if (!file || !video.hasAttribute('src') || !video.error || menu.value !== 'auto') return;
    failed.add(current);
    const next = ['480','720','original'].find(t=>!failed.has(t));
    if (next) {
      e.stopImmediatePropagation();
      choose(next, wantsPlay || !video.paused, video.currentTime || last);
    }
  },true);
  return function setSource(src) {
    clear();
    file = src || ''; last = 0; wantsPlay = false; failed.clear();
    row.hidden = !file;
    if (!file) return;
    try { menu.value = sessionStorage.getItem('portfolio-quality') || 'auto'; } catch {}
    if (!menu.value) menu.value='auto';
    choose(menu.value === 'auto' ? automatic() : menu.value,false,0);
  };
}
