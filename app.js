/* 미디어섬 MEDIAWESOME — portfolio interactions
   No dependencies. Works offline. */
(function () {
  'use strict';

  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var filters = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var countEl = document.getElementById('workCount');
  var emptyEl = document.querySelector('.grid__empty');

  /* ---------------- filters ---------------- */
  function applyFilter(key) {
    var shown = 0;
    cards.forEach(function (card) {
      var match = key === 'all' || card.dataset.cat === key;
      card.classList.toggle('is-hidden', !match);
      if (match) {
        shown += 1;
        card.classList.remove('reveal');
        card.style.transitionDelay = '';
        card.classList.add('is-in');
        card.classList.remove('is-entering');
        void card.offsetWidth;
        card.classList.add('is-entering');
      }
    });
    if (countEl) countEl.textContent = String(shown);
    if (emptyEl) emptyEl.hidden = shown !== 0;
    filters.forEach(function (btn) {
      var on = btn.dataset.filter === key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.dataset.filter);
    });
    btn.addEventListener('keydown', function (e) {
      var i = filters.indexOf(btn);
      var next = null;
      if (e.key === 'ArrowRight') next = filters[(i + 1) % filters.length];
      if (e.key === 'ArrowLeft') next = filters[(i - 1 + filters.length) % filters.length];
      if (next) {
        e.preventDefault();
        next.focus();
        next.click();
      }
    });
  });

  /* ---------------- modal ---------------- */
  var modal = document.getElementById('modal');
  var modalImg = document.getElementById('modalImg');
  var modalYear = document.getElementById('modalYear');
  var modalTitle = document.getElementById('modalTitle');
  var modalMeta = document.getElementById('modalMeta');
  var modalDesc = document.getElementById('modalDesc');
  var modalCat = document.getElementById('modalCat');
  var modalLinks = document.getElementById('modalLinks');
  var modalMedia = modal.querySelector('.modal__media');
  var lastFocus = null;

  function openModal(card) {
    var d = card.dataset;
    if (d.img) {
      modalImg.src = 'assets/' + d.img + '.jpg';
      modalImg.alt = d.title || '';
      modalMedia.hidden = false;
    } else {
      modalImg.removeAttribute('src');
      modalImg.alt = '';
      modalMedia.hidden = true;
    }
    modalYear.textContent = d.year || '';
    modalCat.textContent = d.catLabel || '';
    modalTitle.textContent = d.title || '';
    modalMeta.textContent = d.meta || '';
    modalDesc.textContent = d.desc || '';

    modalLinks.innerHTML = '';
    var anchors = card.querySelectorAll('.card__links a');
    Array.prototype.forEach.call(anchors, function (a) {
      var clone = a.cloneNode(true);
      modalLinks.appendChild(clone);
    });
    if (!anchors.length) {
      var none = document.createElement('span');
      none.className = 'modal__nolink';
      none.textContent = '공개된 외부 링크가 없는 작업입니다.';
      modalLinks.appendChild(none);
    }

    lastFocus = document.activeElement;
    modal.hidden = false;
    modal.querySelector('.modal__panel').scrollTop = 0;
    document.body.classList.add('is-locked');
    modal.querySelector('.modal__close').focus();
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('is-locked');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  cards.forEach(function (card) {
    var triggers = card.querySelectorAll('.card__media, .card__title button');
    Array.prototype.forEach.call(triggers, function (t) {
      t.addEventListener('click', function () { openModal(card); });
    });
  });

  Array.prototype.forEach.call(modal.querySelectorAll('[data-close]'), function (el) {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab' && !modal.hidden) {
      var focusables = modal.querySelectorAll('button, a[href]');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------------- reveal on scroll ---------------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.classList.add('is-in');
          io.unobserve(el);
          window.setTimeout(function () {
            el.classList.remove('reveal');
            el.classList.remove('is-in');
            el.style.transitionDelay = '';
          }, 1200);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    Array.prototype.forEach.call(
      document.querySelectorAll('.section .eyebrow, .section__title, .service, .contact__title'),
      function (el) {
        el.classList.add('reveal');
        io.observe(el);
      }
    );

    cards.forEach(function (card, i) {
      card.classList.add('reveal');
      card.style.transitionDelay = (Math.min(i, 5) * 45) + 'ms';
      io.observe(card);
    });
  } else {
    cards.forEach(function (c) { c.classList.add('is-in'); });
  }

  /* keep the count honest on load */
  if (countEl) countEl.textContent = String(cards.length);
})();
