/* t2067u — upload B&W → same-session color preview (browser ORT only) */
(function () {
  var MAX_BYTES = 10 * 1024 * 1024;
  var CHECKOUT = 'https://buy.stripe.com/eVq7sLe8ugCA9db4Tt0gw00';
  // Same-origin worker proxy (GitHub Release INT8 v5, edge-cacheable .bin) + direct release fallback.
  var MODEL_URL = '/models/colorization_siggraph17_int8_v5.bin';
  var MODEL_CDN_FALLBACK = 'https://github.com/OK1766/colorize-old/releases/download/model-int8-v5/colorization_siggraph17_int8_v5.bin';
  var MODEL_LOAD_MSG = 'Could not load the colorize engine. Check your connection and try again, or email one photo to free@colorizeold.com (subject: Free colorize trial).';
  var CLASSIFIER_FAIL_MSG = 'Could not load the safety checker. Try again in a moment, or email one photo to free@colorizeold.com (subject: Free colorize trial).';
  var BLOCK_MSG = 'This image can\'t be processed.';
  var BAN_MSG = 'Uploads are temporarily disabled on this device after repeated blocked images. Try again in 24 hours.';
  var LS_BLOCKS = 'cz_nsfw_blocks';
  var LS_BAN_UNTIL = 'cz_nsfw_ban_until';
  var drop = document.getElementById('upload-drop');
  var input = document.getElementById('upload-input');
  var statusEl = document.getElementById('upload-status');
  var preview = document.getElementById('upload-preview');
  var beforeImg = document.getElementById('upload-before');
  var afterImg = document.getElementById('upload-after');
  var dl = document.getElementById('upload-download');
  var pay = document.getElementById('upload-pay');
  if (!drop || !input) return;

  var ortSessionPromise = null;

  function setStatus(t) { if (statusEl) statusEl.textContent = t || ''; }
  function showPreview(beforeUrl, afterUrl) {
    if (beforeImg) beforeImg.src = beforeUrl;
    if (afterImg) afterImg.src = afterUrl;
    if (preview) preview.hidden = false;
    if (dl) { dl.href = afterUrl; dl.download = 'colorizeold-preview.jpg'; }
    if (pay) pay.href = CHECKOUT;
    var slider = preview && preview.querySelector('.ba-slider');
    if (slider && window.ColorizeBeforeAfter) window.ColorizeBeforeAfter.init(slider);
    var upsell = document.getElementById('upload-upsell');
    if (upsell) upsell.hidden = false;
    preview && preview.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function hidePreview() {
    if (preview) preview.hidden = true;
    if (beforeImg) beforeImg.removeAttribute('src');
    if (afterImg) afterImg.removeAttribute('src');
    if (dl) dl.removeAttribute('href');
  }

  function uploadBanned() {
    var until = parseInt(localStorage.getItem(LS_BAN_UNTIL) || '0', 10);
    if (until > Date.now()) return true;
    if (until) localStorage.removeItem(LS_BAN_UNTIL);
    return false;
  }
  function applyUploaderDisabled(disabled) {
    drop.classList.toggle('disabled', !!disabled);
    drop.setAttribute('aria-disabled', disabled ? 'true' : 'false');
    input.disabled = !!disabled;
    if (disabled) drop.style.pointerEvents = 'none';
    else drop.style.pointerEvents = '';
  }
  function recordLocalBlock() {
    var now = Date.now();
    var day = 24 * 60 * 60 * 1000;
    var arr = [];
    try { arr = JSON.parse(localStorage.getItem(LS_BLOCKS) || '[]'); } catch (e) {}
    arr = arr.filter(function (t) { return now - t < day; });
    arr.push(now);
    localStorage.setItem(LS_BLOCKS, JSON.stringify(arr));
    if (arr.length >= 3) localStorage.setItem(LS_BAN_UNTIL, String(now + day));
  }
  async function postStrike() {
    var body = { ts: Date.now() };
    if (window.COLORIZE_CREDIT_TOKEN) body.token = window.COLORIZE_CREDIT_TOKEN;
    try {
      await fetch('/api/strike', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    } catch (e) {}
  }
  function classifierFailed(result) {
    return !result || !result.ok || result.reason_class === 'classifier_error';
  }
  async function handleClassifierFailure(gate, result) {
    if (window.ColorizeNsfw && window.ColorizeNsfw.logEvent) window.ColorizeNsfw.logEvent(Object.assign({ gate: gate }, result));
    hidePreview();
    setStatus(CLASSIFIER_FAIL_MSG);
  }
  async function handleSafetyBlock(gate, result) {
    if (window.ColorizeNsfw && window.ColorizeNsfw.logEvent) window.ColorizeNsfw.logEvent(Object.assign({ gate: gate }, result));
    recordLocalBlock();
    await postStrike();
    if (uploadBanned()) applyUploaderDisabled(true);
    hidePreview();
    setStatus(uploadBanned() ? BAN_MSG : BLOCK_MSG);
  }

  function modelLoadError(cause) {
    var e = new Error('MODEL_LOAD');
    e.code = 'MODEL_LOAD';
    if (cause) e.cause = cause;
    return e;
  }
  async function probeModelUrl(url) {
    var res = await fetch(url, { headers: { Range: 'bytes=0-15' } });
    if (!(res.ok || res.status === 206)) throw new Error('HTTP ' + res.status);
    var cr = res.headers.get('content-range') || '';
    var mm = /\/(\d+)\s*$/.exec(cr);
    var total = mm ? parseInt(mm[1], 10) : parseInt(res.headers.get('content-length') || '0', 10);
    if (total && total < 1000000) throw new Error('not a model (' + total + ' bytes)');
    return true;
  }
  async function getOrtSession() {
    if (ortSessionPromise) return ortSessionPromise;
    ortSessionPromise = (async function () {
      if (typeof ort === 'undefined') throw modelLoadError(new Error('ort missing'));
      setStatus('Loading colorize engine (~42 MB first visit, cached locally)…');
      var urls = [MODEL_URL, MODEL_CDN_FALLBACK];
      var lastErr;
      for (var i = 0; i < urls.length; i++) {
        try {
          await probeModelUrl(urls[i]);
          return await ort.InferenceSession.create(urls[i], {
            executionProviders: ['wasm'],
            graphOptimizationLevel: 'all'
          });
        } catch (e) {
          lastErr = e;
        }
      }
      throw modelLoadError(lastErr);
    })();
    try {
      return await ortSessionPromise;
    } catch (e) {
      ortSessionPromise = null;
      throw e;
    }
  }

  async function fileToCanvas(file) {
    var bmp = await createImageBitmap(file);
    var maxSide = 1600;
    var w = bmp.width, h = bmp.height;
    if (Math.max(w, h) > maxSide) {
      var s = maxSide / Math.max(w, h);
      w = Math.round(w * s); h = Math.round(h * s);
    }
    var canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d').drawImage(bmp, 0, 0, w, h);
    if (bmp.close) bmp.close();
    return canvas;
  }

  async function safetyCheck(canvas, gate) {
    if (!window.ColorizeNsfw || !window.ColorizeNsfw.checkImage) {
      return { ok: false, blocked: true, reason_class: 'classifier_error', score_bucket: 'error', gate: gate };
    }
    setStatus(gate === 'input' ? 'Checking image…' : 'Checking result…');
    return window.ColorizeNsfw.checkImage(canvas, gate);
  }

  async function colorizeViaOrt(file) {
    var session = await getOrtSession();
    setStatus('Colorizing in your browser…');
    var canvas = await fileToCanvas(file);
    var w = canvas.width, h = canvas.height;
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    var rgba = ctx.getImageData(0, 0, w, h).data;
    var L = new Float32Array(w * h);
    for (var i = 0, p = 0; i < rgba.length; i += 4, p++) {
      var r = rgba[i] / 255, g = rgba[i + 1] / 255, b = rgba[i + 2] / 255;
      r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
      g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
      b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;
      var x = (r * 0.412453 + g * 0.357580 + b * 0.180423) / 0.950456;
      var y = (r * 0.212671 + g * 0.715160 + b * 0.072169);
      var z = (r * 0.019334 + g * 0.119193 + b * 0.950227) / 1.088754;
      var fy = y > 0.008856 ? Math.cbrt(y) : (7.787 * y + 16 / 116);
      L[p] = y > 0.008856 ? (116 * fy - 16) : (903.3 * y);
    }
    var Lin = new Float32Array(1 * 1 * 224 * 224);
    for (var yy = 0; yy < 224; yy++) {
      for (var xx = 0; xx < 224; xx++) {
        var srcX = (xx + 0.5) * w / 224 - 0.5;
        var srcY = (yy + 0.5) * h / 224 - 0.5;
        var x0 = Math.max(0, Math.min(w - 1, Math.floor(srcX)));
        var y0 = Math.max(0, Math.min(h - 1, Math.floor(srcY)));
        var x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1);
        var ax = srcX - x0, ay = srcY - y0;
        var v = L[y0 * w + x0] * (1 - ax) * (1 - ay) + L[y0 * w + x1] * ax * (1 - ay) +
                L[y1 * w + x0] * (1 - ax) * ay + L[y1 * w + x1] * ax * ay;
        Lin[yy * 224 + xx] = v - 50;
      }
    }
    var feeds = {};
    feeds['data_l'] = new ort.Tensor('float32', Lin, [1, 1, 224, 224]);
    var out = await session.run(feeds);
    var abT = out['class8_ab'];
    var ab = abT.data;
    var ah = abT.dims[2], aw = abT.dims[3];
    var outCanvas = document.createElement('canvas');
    outCanvas.width = w; outCanvas.height = h;
    var octx = outCanvas.getContext('2d');
    var img = octx.createImageData(w, h);
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var u = (x + 0.5) * aw / w - 0.5;
        var vv = (y + 0.5) * ah / h - 0.5;
        var ux0 = Math.max(0, Math.min(aw - 1, Math.floor(u)));
        var vy0 = Math.max(0, Math.min(ah - 1, Math.floor(vv)));
        var ux1 = Math.min(aw - 1, ux0 + 1), vy1 = Math.min(ah - 1, vy0 + 1);
        var uax = u - ux0, vay = vv - vy0;
        function sampleCh(ch) {
          var base = ch * ah * aw;
          return ab[base + vy0 * aw + ux0] * (1 - uax) * (1 - vay) +
                 ab[base + vy0 * aw + ux1] * uax * (1 - vay) +
                 ab[base + vy1 * aw + ux0] * (1 - uax) * vay +
                 ab[base + vy1 * aw + ux1] * uax * vay;
        }
        var A = sampleCh(0), B = sampleCh(1);
        var LL = L[y * w + x];
        var fy2 = (LL + 16) / 116;
        var fx2 = fy2 + A / 500;
        var fz2 = fy2 - B / 200;
        function fInv(t) { var t3 = t * t * t; return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787; }
        var X = 0.950456 * fInv(fx2);
        var Y = fInv(fy2);
        var Z = 1.088754 * fInv(fz2);
        var rr = X * 3.240479 + Y * -1.537150 + Z * -0.498535;
        var gg = X * -0.969256 + Y * 1.875992 + Z * 0.041556;
        var bb = X * 0.055648 + Y * -0.204043 + Z * 1.057311;
        function gamma(c) {
          c = Math.max(0, Math.min(1, c));
          return c > 0.0031308 ? (1.055 * Math.pow(c, 1 / 2.4) - 0.055) : (12.92 * c);
        }
        var o = (y * w + x) * 4;
        img.data[o] = Math.round(gamma(rr) * 255);
        img.data[o + 1] = Math.round(gamma(gg) * 255);
        img.data[o + 2] = Math.round(gamma(bb) * 255);
        img.data[o + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    if (!window.COLORIZE_CREDIT_TOKEN) {
      octx.save();
      octx.globalAlpha = 0.14;
      octx.fillStyle = '#fff';
      octx.translate(w / 2, h / 2);
      octx.rotate(-0.35);
      octx.font = '600 ' + Math.max(14, Math.round(w / 14)) + 'px system-ui,sans-serif';
      octx.fillText('Colorize Old · preview', -w / 3, 0);
      octx.restore();
    }
    var afterUrl = await new Promise(function (resolve) {
      outCanvas.toBlob(function (b) { resolve(URL.createObjectURL(b)); }, 'image/jpeg', 0.92);
    });
    return { afterUrl: afterUrl, outCanvas: outCanvas };
  }

  async function handleFile(file) {
    if (uploadBanned()) {
      applyUploaderDisabled(true);
      setStatus(BAN_MSG);
      return;
    }
    if (!file || !file.type.match(/^image\/(jpeg|png|webp)/)) {
      setStatus('Please choose a JPEG/PNG (max ~10 MB).');
      return;
    }
    if (file.size > MAX_BYTES) {
      setStatus('File too large (max ~10 MB).');
      return;
    }
    var jobId = null;
    var held = false;
    var timedOut = false;
    var le = document.getElementById('left');
    var timeoutMs = (window.COLORIZE_CREDIT_TIMEOUT_MS > 0) ? window.COLORIZE_CREDIT_TIMEOUT_MS : (8 * 60 * 1000);
    function newJobId() {
      var b = new Uint8Array(16);
      (window.crypto || crypto).getRandomValues(b);
      return Array.prototype.map.call(b, function (x) { return x.toString(16).padStart(2, '0'); }).join('');
    }
    async function creditAction(action, id) {
      var cr = await fetch('/api/credits/use', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: window.COLORIZE_CREDIT_TOKEN, job_id: id, action: action }) });
      var cj = await cr.json().catch(function () { return {}; });
      if (le && typeof cj.left === 'number') le.textContent = cj.left;
      cj._status = cr.status;
      return cj;
    }

    drop.classList.add('busy');
  var timer = null;
    var beforeUrl = null;
    try {
      var inputCanvas = await fileToCanvas(file);
      var inputCheck = await safetyCheck(inputCanvas, 'input');
      if (inputCheck.blocked) {
        if (classifierFailed(inputCheck)) await handleClassifierFailure('input', inputCheck);
        else await handleSafetyBlock('input', inputCheck);
        return;
      }
      if (window.COLORIZE_CREDIT_TOKEN) {
        jobId = newJobId();
        var hj = await creditAction('hold', jobId);
        if (!hj.ok) {
          if (hj._status === 429) setStatus(BAN_MSG);
          else setStatus(hj.left === 0 ? 'No credits left on this pack.' : 'Could not use a credit: ' + (hj.error || hj._status));
          return;
        }
        held = true;
      }
      beforeUrl = URL.createObjectURL(file);
      var work = colorizeViaOrt(file);
      var colorized;
      if (held) {
        colorized = await Promise.race([
          work,
          new Promise(function (_, reject) {
            timer = setTimeout(function () { timedOut = true; reject(new Error('timeout')); }, timeoutMs);
          })
        ]);
      } else {
        colorized = await work;
      }
      if (timer) clearTimeout(timer);
      var outputCheck = await safetyCheck(colorized.outCanvas, 'output');
      if (outputCheck.blocked) {
        if (held) {
          try { await creditAction('release', jobId); } catch (re) {}
        }
        if (classifierFailed(outputCheck)) await handleClassifierFailure('output', outputCheck);
        else await handleSafetyBlock('output', outputCheck);
        if (beforeUrl) URL.revokeObjectURL(beforeUrl);
        if (colorized.afterUrl) URL.revokeObjectURL(colorized.afterUrl);
        return;
      }
      var committed = false;
      if (held) {
        var cj = null;
        for (var ri = 0; ri < 3; ri++) {
          try { cj = await creditAction('commit', jobId); if (cj && cj.ok) { committed = true; break; } } catch (ce) { cj = null; }
        }
        if (!committed) {
          try { await creditAction('release', jobId); } catch (re) {}
          if (beforeUrl) URL.revokeObjectURL(beforeUrl);
          if (colorized.afterUrl) URL.revokeObjectURL(colorized.afterUrl);
          hidePreview();
          setStatus('Colorize finished but we could not confirm your credit. Your credit was returned. Try again or use the email backup below.');
          return;
        }
      }
      showPreview(beforeUrl, colorized.afterUrl);
      setStatus(window.COLORIZE_CREDIT_TOKEN ? 'Done — 1 credit used. Download your color JPEG below.' : 'Done — your free preview is below.');
    } catch (e) {
      if (timer) clearTimeout(timer);
      if (held) {
        try { await creditAction('release', jobId); } catch (re) {}
      }
      if (beforeUrl) URL.revokeObjectURL(beforeUrl);
      console.error(e);
      if (timedOut) setStatus('Colorize timed out. Your credit was returned. Try again or use the email backup below.');
      else if (e && e.code === 'MODEL_LOAD') setStatus(MODEL_LOAD_MSG + (held ? ' Your credit was returned.' : ''));
      else if (held) setStatus('Colorize failed: ' + (e && e.message ? e.message : e) + '. Your credit was returned. Try again or use the email backup below.');
      else setStatus('Colorize failed: ' + (e && e.message ? e.message : e) + '. Prefer email backup below.');
    } finally {
      drop.classList.remove('busy');
    }
  }

  if (uploadBanned()) {
    applyUploaderDisabled(true);
    setStatus(BAN_MSG);
  }

  drop.addEventListener('click', function () { if (!input.disabled) input.click(); });
  drop.addEventListener('keydown', function (e) {
    if (input.disabled) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
  });
  drop.addEventListener('dragover', function (e) { if (input.disabled) return; e.preventDefault(); drop.classList.add('drag'); });
  drop.addEventListener('dragleave', function () { drop.classList.remove('drag'); });
  drop.addEventListener('drop', function (e) {
    e.preventDefault(); drop.classList.remove('drag');
    if (input.disabled) return;
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleFile(f);
  });
  input.addEventListener('change', function () {
    if (input.files && input.files[0]) handleFile(input.files[0]);
  });
  document.addEventListener('paste', function (e) {
    if (input.disabled || !e.clipboardData || !e.clipboardData.files || !e.clipboardData.files.length) return;
    var f = e.clipboardData.files[0];
    if (f && f.type.match(/^image\//)) handleFile(f);
  });
})();