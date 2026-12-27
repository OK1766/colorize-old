/* Client-side NSFW gate (nsfwjs / MIT). Images stay in the browser. */
(function (global) {
  var THRESH = 0.6;
  var MODEL_BASE = '/models/nsfw-mobilenet/';
  var LOAD_TIMEOUT_MS = 45000;
  var modelPromise = null;

  function withTimeout(promise, ms, label) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        reject(new Error(label || 'timeout'));
      }, ms);
      Promise.resolve(promise).then(function (v) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve(v);
      }, function (e) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        reject(e);
      });
    });
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('script load failed: ' + src)); };
      document.head.appendChild(s);
    });
  }

  function scoreBucket(score) {
    if (!Number.isFinite(score)) return 'unknown';
    var b = Math.floor(score * 10) / 10;
    if (b > 1) b = 1;
    if (b < 0) b = 0;
    return String(b);
  }

  function nsfwSum(predictions) {
    var sum = 0;
    for (var i = 0; i < predictions.length; i++) {
      var c = predictions[i].className;
      if (c === 'Porn' || c === 'Hentai' || c === 'Sexy') sum += predictions[i].probability;
    }
    return sum;
  }

  function topClass(predictions) {
    var best = predictions[0];
    for (var i = 1; i < predictions.length; i++) {
      if (predictions[i].probability > best.probability) best = predictions[i];
    }
    return best && best.className ? best.className : 'unknown';
  }

  function ensureModel() {
    if (modelPromise) return modelPromise;
    modelPromise = withTimeout((async function () {
      if (typeof nsfwjs === 'undefined') {
        if (typeof tf === 'undefined') await loadScript('/js/vendor/tf.min.js');
        await loadScript('/js/vendor/nsfwjs.min.js');
      }
      if (typeof nsfwjs === 'undefined') throw new Error('nsfwjs missing');
      return nsfwjs.load(MODEL_BASE);
    })(), LOAD_TIMEOUT_MS, 'classifier load timeout');
    return modelPromise.catch(function (e) {
      modelPromise = null;
      throw e;
    });
  }

  async function classifyEl(el) {
    var model = await ensureModel();
    return model.classify(el);
  }

  async function checkImage(el, gate) {
    try {
      var predictions = await classifyEl(el);
      var score = nsfwSum(predictions);
      var blocked = score >= THRESH;
      return {
        ok: true,
        blocked: blocked,
        score: score,
        reason_class: blocked ? topClass(predictions) : 'pass',
        score_bucket: scoreBucket(score),
        gate: gate || 'unknown'
      };
    } catch (e) {
      return {
        ok: false,
        blocked: true,
        score: null,
        reason_class: 'classifier_error',
        score_bucket: 'error',
        gate: gate || 'unknown',
        error: String(e && e.message ? e.message : e)
      };
    }
  }

  function logEvent(result) {
    try {
      console.info('[colorize-safety]', JSON.stringify({
        ts: Date.now(),
        blocked: !!result.blocked,
        reason_class: result.reason_class,
        score_bucket: result.score_bucket,
        gate: result.gate
      }));
    } catch (e) {}
  }

  global.ColorizeNsfw = {
    THRESH: THRESH,
    ensureModel: ensureModel,
    checkImage: checkImage,
    logEvent: logEvent,
    scoreBucket: scoreBucket,
    nsfwSum: nsfwSum
  };
})(typeof window !== 'undefined' ? window : globalThis);