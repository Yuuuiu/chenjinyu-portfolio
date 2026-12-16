(function () {
  'use strict';
  var dialog, displayImage, displayCaption, trigger;
  var assetHost = 'https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/';
  function configureAsset(img) {
    if (img.dataset.portfolioAsset || !img.closest('[data-portfolio-image]')) return;
    var source = img.getAttribute('src'), path;
    if (!source || !/^https?:$/.test(location.protocol)) return;
    try { path = new URL(source, location.href); } catch (_) { return; }
    if (path.origin !== location.origin) return;
    var match = path.pathname.match(/\/(assets\/(case-materials|images\/xiuzang)\/.+\.(?:webp|jpe?g|png))$/i);
    if (!match) return;
    var mirror = assetHost + (match[2] === 'case-materials' ? '' : 'portfolio-asset-preview-20261217/') + match[1];
    var sized = mirror + '?x-oss-process=image/resize,w_900/format,jpg/quality,q_86';
    var sources = [sized, path.href, mirror], attempt = 0;
    img.dataset.portfolioAsset = '1';
    img.dataset.portfolioSource = source;
    img.dataset.previewLarge = mirror + '?x-oss-process=image/resize,w_1600/format,jpg/quality,q_90';
    img.referrerPolicy = 'no-referrer';
    img.onerror = function () {
      if (++attempt < sources.length) { img.src = sources[attempt]; return; }
      img.hidden = true;
      var button = img.closest('[data-portfolio-image]');
      if (!button || button.querySelector('.asset-retry')) return;
      var retry = document.createElement('span'); retry.className = 'asset-retry';
      retry.textContent = '图片没加载出来，点这里重试';
      button.appendChild(retry);
    };
    img.src = sized;
  }
  function scanAssets(root) {
    if (root.nodeType !== 1) return;
    if (root.matches('img')) configureAsset(root);
    root.querySelectorAll('[data-portfolio-image] img').forEach(configureAsset);
  }
  scanAssets(document.body);
  new MutationObserver(function (records) {
    records.forEach(function (record) { record.addedNodes.forEach(scanAssets); });
  }).observe(document.body, {childList: true, subtree: true});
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
    displayImage = document.createElement('img'); displayImage.draggable = false; displayImage.referrerPolicy = 'no-referrer';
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
    var retry = b.querySelector('.asset-retry');
    if (retry) {
      retry.remove();
      img.hidden = false;
      img.src = img.dataset.portfolioSource;
      delete img.dataset.portfolioAsset;
      configureAsset(img);
      return;
    }
    if (!img.complete || !img.naturalWidth) return;
    var fallback = img.currentSrc || img.src;
    displayImage.onerror = function () {
      displayImage.onerror = null;
      displayImage.src = fallback;
    };
    displayImage.src = img.dataset.previewLarge || fallback;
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
