(function () {
  'use strict';
  var dialog, displayImage, displayCaption, trigger;
  function ensureDialog() {
    if (dialog) return;
    dialog = document.createElement('dialog');
    dialog.className = 'xiuzang-characters portfolio-image-preview';
    dialog.setAttribute('aria-label', '作品集图片预览');
    var bar = document.createElement('form');
    bar.method = 'dialog';
    var close = document.createElement('button');
    close.type = 'submit'; close.textContent = '关闭预览'; close.autofocus = true;
    bar.appendChild(close); dialog.appendChild(bar);
    displayImage = document.createElement('img'); displayImage.draggable = false;
    dialog.appendChild(displayImage);
    displayCaption = document.createElement('p');
    dialog.appendChild(displayCaption);
    dialog.addEventListener('close', function () {
      displayImage.removeAttribute('src');
      if (trigger && trigger.isConnected) trigger.focus();
    });
    dialog.addEventListener('click', function (e) {
      if (e.target !== dialog) return;
      var r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
    document.body.appendChild(dialog);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-portfolio-image]');
    if (!b) return;
    var img = b.querySelector('img');
    if (!img) return;
    e.preventDefault();
    ensureDialog();
    trigger = b;
    displayImage.src = img.currentSrc || img.src;
    displayImage.alt = img.alt || '作品集图片预览';
    displayCaption.textContent = img.alt || '';
    if (!dialog.open) dialog.showModal();
  });
  function mediaOnly(target) {
    return target && target.closest && target.closest('img, canvas, video, [data-portfolio-image]');
  }
  document.addEventListener('contextmenu', function (e) {
    if (mediaOnly(e.target)) e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    if (mediaOnly(e.target)) e.preventDefault();
  });
  document.querySelectorAll('video').forEach(function (video) {
    if (video.controlsList) video.controlsList.add('nodownload');
  });
})();
