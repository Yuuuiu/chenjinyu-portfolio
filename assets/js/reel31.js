(() => {
  'use strict';
  const opener = document.querySelector('#reel31Open');
  const dialog = document.querySelector('#reel31Dialog');
  if (!opener || !dialog) return;
  const close = dialog.querySelector('.reel-close');
  const video = dialog.querySelector('video');
  const alert = dialog.querySelector('.reel-alert');
  const preview = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const src = preview ? 'assets/videos/chenjinyu_showreel_31s.mp4' : video.dataset.public;
  if (!preview) video.poster = 'https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/portfolio-v2-public-0054928/assets/images/showreel_31s_cover.jpg';
  opener.addEventListener('click', () => {
    if (dialog.open) return;
    alert.hidden = true;
    dialog.showModal();
    video.src = src;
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
    video.pause();
    video.removeAttribute('src');
    video.load();
    opener.focus({preventScroll:true});
  });
})();
