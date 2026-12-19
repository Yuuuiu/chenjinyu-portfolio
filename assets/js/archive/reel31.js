(() => {
  'use strict';
  const opener = document.querySelector('#reel31Open');
  const dialog = document.querySelector('#reel31Dialog');
  if (!opener || !dialog) return;
  const close = dialog.querySelector('.reel-close');
  const video = dialog.querySelector('video');
  const alert = dialog.querySelector('.reel-alert');
  const src = video.dataset.public;
  const setQuality = attachQuality(video, () => { alert.hidden = true; });
  opener.addEventListener('click', () => {
    if (dialog.open) return;
    alert.hidden = true;
    dialog.showModal();
    video.poster = video.dataset.poster;
    setQuality(src);
    const start = video.play();
    if (start) start.catch(() => { /* Native Play remains available. */ });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });
  video.addEventListener('error', () => {
    if (dialog.open && video.hasAttribute('src')) alert.hidden = false;
  });
  dialog.addEventListener('close', () => {
    setQuality();
    video.pause();
    video.removeAttribute('src');
    video.load();
    opener.focus({preventScroll:true});
  });
})();
