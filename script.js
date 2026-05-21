(function () {
  var SLIDE_COUNT = 8;
  var MANIFEST_PATH = 'images-manifest.json';

  var stage = document.getElementById('slides');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var curIndexEl = document.getElementById('curIndex');
  var totalIndexEl = document.getElementById('totalIndex');
  var captionName = document.getElementById('captionName');
  var captionPrice = document.getElementById('captionPrice');
  var heroTitle = document.getElementById('heroTitle');
  var heroSub = document.getElementById('heroSub');
  var progressBar = document.getElementById('progressBar');
  var carousel = document.getElementById('carousel');

  var FALLBACK_COLORS = [
    '#c9b8a3', '#c4a584', '#8eb8a3', '#d8a7a0',
    '#a89ac8', '#8eb8b8', '#b8a08e', '#b8b88e',
  ];

  var DEFAULT_TITLES = ['光影之间', '风吟之诗', '花信来时', '月下独白', '晨露微光', '叶落知秋', '水镜浮光', '云裳轻语'];
  var DEFAULT_SUBS = ['BLOOM 2026 春夏系列', '演绎柔软与坚定'];

  var imagesData = [];
  var total = 0;
  var current = 0;
  var DURATION = 5000;
  var timer = null;
  var progressTimer = null;
  var progress = 0;

  function resolveCaption(img, index) {
    var c = img.caption || {};
    return {
      title: c.title || DEFAULT_TITLES[index % DEFAULT_TITLES.length],
      sub: c.sub || DEFAULT_SUBS[index % DEFAULT_SUBS.length],
      name: c.name || '精选单品 ' + String(index + 1).padStart(2, '0'),
      price: c.price || '¥ ---',
    };
  }

  function pad(n) { return String(n + 1).padStart(2, '0'); }

  function styleFor(off) {
    var abs = Math.abs(off);
    var sign = off === 0 ? 0 : (off > 0 ? 1 : -1);
    if (abs === 0) {
      return { tx: 0, sc: 1.0, op: 1, z: 30, rot: 0, blur: 0 };
    } else if (abs === 1) {
      return { tx: sign * 280, sc: 0.78, op: 0.85, z: 20, rot: -sign * 16, blur: 0.5 };
    } else if (abs === 2) {
      return { tx: sign * 480, sc: 0.58, op: 0.45, z: 10, rot: -sign * 22, blur: 1.5 };
    } else {
      return { tx: sign * 600, sc: 0.45, op: 0, z: 0, rot: -sign * 28, blur: 3 };
    }
  }

  function applyPositions() {
    var items = stage.querySelectorAll('.cf-item');
    items.forEach(function (el, i) {
      var off = i - current;
      var half = Math.floor(total / 2);
      if (off > half) off -= total;
      if (off < -half) off += total;

      var s = styleFor(off);
      el.style.transform = 'translate(-50%, -50%) translateX(' + s.tx + 'px) scale(' + s.sc + ') rotateY(' + s.rot + 'deg)';
      el.style.opacity = s.op;
      el.style.zIndex = s.z;
      el.style.filter = s.blur ? 'blur(' + s.blur + 'px) brightness(.85)' : 'none';
      el.classList.toggle('active', off === 0);
    });
  }

  function updateCaption() {
    var c = resolveCaption(imagesData[current], current);
    curIndexEl.textContent = pad(current);
    captionName.textContent = c.name;
    captionPrice.textContent = c.price;
    heroTitle.style.opacity = 0;
    heroSub.style.opacity = 0;
    setTimeout(function () {
      heroTitle.textContent = c.title;
      heroSub.textContent = c.sub;
      heroTitle.style.opacity = 1;
      heroSub.style.opacity = 1;
    }, 250);
  }

  function go(index) {
    current = (index + total) % total;
    applyPositions();
    updateCaption();
    resetProgress();
  }
  function next() { go(current + 1); }
  function prev() { go(current - 1); }

  function resetProgress() {
    progress = 0;
    progressBar.style.width = '0%';
    clearInterval(progressTimer);
    var step = 50;
    progressTimer = setInterval(function () {
      progress += step;
      var pct = Math.min((progress / DURATION) * 100, 100);
      progressBar.style.width = pct + '%';
    }, step);
  }
  function startAuto() {
    stopAuto();
    timer = setInterval(next, DURATION);
    resetProgress();
  }
  function stopAuto() {
    clearInterval(timer);
    clearInterval(progressTimer);
  }

  function attachEvents() {
    var items = stage.querySelectorAll('.cf-item');
    items.forEach(function (el, i) {
      el.addEventListener('click', function () {
        if (i !== current) { go(i); startAuto(); }
      });
    });

    nextBtn.addEventListener('click', function () { next(); startAuto(); });
    prevBtn.addEventListener('click', function () { prev(); startAuto(); });

    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { next(); startAuto(); }
      if (e.key === 'ArrowLeft') { prev(); startAuto(); }
    });

    var startX = 0;
    carousel.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) next(); else prev();
        startAuto();
      }
    });
  }

  function buildCarousel(images) {
    stage.innerHTML = '';
    images.forEach(function (img, i) {
      var item = document.createElement('div');
      item.className = 'cf-item';
      item.dataset.index = i;

      var color = FALLBACK_COLORS[i % FALLBACK_COLORS.length];
      var cap = resolveCaption(img, i);

      item.innerHTML =
        '<div class="cf-card">' +
        '<div class="cf-img" style="background-image:url(\'' + img.src + '\'); background-color:' + color + '"></div>' +
        '<div class="cf-tag">' + pad(i) + ' · ' + cap.name.toUpperCase() + '</div>' +
        '</div>';

      stage.appendChild(item);
    });
  }

  function showFallbackState(reason) {
    stage.innerHTML =
      '<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);text-align:center;color:var(--c-muted,#807770);font-size:14px;letter-spacing:2px;">' +
      '暂无图片' +
      (reason ? '<br><span style="font-size:12px;opacity:.6">' + reason + '</span>' : '') +
      '</div>';
  }

  function init() {
    heroTitle.style.transition = 'opacity .4s ease';
    heroSub.style.transition = 'opacity .4s ease';

    fetch(MANIFEST_PATH)
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.json();
      })
      .then(function (manifest) {
        if (!manifest.images || manifest.images.length === 0) throw new Error('No images');

        var shuffled = manifest.images.slice();
        for (var i = shuffled.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = shuffled[i];
          shuffled[i] = shuffled[j];
          shuffled[j] = tmp;
        }

        imagesData = shuffled.slice(0, SLIDE_COUNT);
        total = imagesData.length;
        totalIndexEl.textContent = String(total).padStart(2, '0');

        buildCarousel(imagesData);
        attachEvents();
        applyPositions();
        updateCaption();
        startAuto();
      })
      .catch(function (err) {
        console.error('Carousel init failed:', err);
        showFallbackState(err.message);
      });
  }

  init();
})();
