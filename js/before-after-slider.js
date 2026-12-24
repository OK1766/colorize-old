/**
 * Accessible before/after comparison slider (mouse, touch, keyboard).
 * Expects: .ba-slider > img.ba-before, img.ba-after + input.ba-range
 */
(function () {
  function init(root) {
    if (!root || root.dataset.baReady === '1') return;
    var before = root.querySelector('img.ba-before');
    var after = root.querySelector('img.ba-after');
    var input = root.querySelector('input.ba-range');
    var clip = root.querySelector('.ba-clip');
    if (!before || !after || !input) return;
    root.dataset.baReady = '1';

    function setPct(pct) {
      var p = Math.max(0, Math.min(100, pct));
      input.value = String(Math.round(p));
      root.style.setProperty('--ba-pct', p + '%');
      if (clip) clip.style.width = p + '%';
      root.setAttribute('aria-valuenow', String(Math.round(p)));
    }

    function fromClientX(clientX) {
      var rect = root.getBoundingClientRect();
      if (!rect.width) return;
      setPct(((clientX - rect.left) / rect.width) * 100);
    }

    input.addEventListener('input', function () {
      setPct(parseFloat(input.value) || 50);
    });

    root.addEventListener('pointerdown', function (e) {
      if (e.target === input) return;
      root.setPointerCapture(e.pointerId);
      fromClientX(e.clientX);
    });
    root.addEventListener('pointermove', function (e) {
      if (!root.hasPointerCapture(e.pointerId)) return;
      fromClientX(e.clientX);
    });
    root.addEventListener('pointerup', function (e) {
      try { root.releasePointerCapture(e.pointerId); } catch (err) {}
    });

    root.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 2;
      var v = parseFloat(input.value) || 50;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        setPct(v - step);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        setPct(v + step);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setPct(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setPct(100);
      }
    });

    setPct(parseFloat(input.value) || 50);
  }

  function scan() {
    document.querySelectorAll('.ba-slider').forEach(init);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scan);
  } else {
    scan();
  }

  window.ColorizeBeforeAfter = { init: init, scan: scan };
})();