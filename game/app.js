/* Twin Lanterns — game logic.
   Click either picture (or steer the lantern ring with the arrow keys and
   press Enter) to mark a difference. 100 points a find, +15 per streak
   step, −25 a miss, −40 a hint (three per level), and a 2-points-a-second
   bonus for finishing under par. */

(function () {
  'use strict';

  var LEVELS = window.TWIN_LANTERNS_LEVELS;
  var HIT_RADIUS = 60;
  var HINTS_PER_LEVEL = 3;

  var els = {
    tabs: document.getElementById('level-tabs'),
    diffLeft: document.getElementById('diff-left'),
    dots: document.getElementById('found-dots'),
    clock: document.getElementById('clock'),
    parLabel: document.getElementById('par-label'),
    score: document.getElementById('score'),
    streak: document.getElementById('streak-label'),
    mistakes: document.getElementById('mistakes'),
    hintsLabel: document.getElementById('hints-label'),
    hintButton: document.getElementById('hint-button'),
    boardA: document.getElementById('board-a'),
    boardB: document.getElementById('board-b'),
    nameA: document.getElementById('level-name-a'),
    nameB: document.getElementById('level-name-b'),
    message: document.getElementById('status-message'),
    overlay: document.getElementById('complete-overlay'),
    completeKicker: document.getElementById('complete-kicker'),
    completeTitle: document.getElementById('complete-title'),
    stars: document.getElementById('stars'),
    breakdown: document.getElementById('breakdown'),
    replay: document.getElementById('replay-button'),
    next: document.getElementById('next-button')
  };

  var state = null;
  var timerId = null;
  var audioCtx = null;

  /* ---------- sound: tiny WebAudio beeps, created on first interaction ---------- */

  function beep(freq, startIn, duration, type, gain) {
    if (!audioCtx) return;
    var t = audioCtx.currentTime + startIn;
    var osc = audioCtx.createOscillator();
    var amp = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain || 0.12, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function ensureAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  function soundFound(streak) {
    var base = 660 + Math.min(streak, 6) * 60;
    beep(base, 0, 0.16, 'sine', 0.14);
    beep(base * 1.335, 0.09, 0.22, 'sine', 0.14);
  }
  function soundMiss() { beep(196, 0, 0.22, 'triangle', 0.12); }
  function soundHint() { beep(880, 0, 0.14, 'sine', 0.1); beep(1174, 0.1, 0.2, 'sine', 0.1); }
  function soundWin() {
    [523, 659, 784, 1046].forEach(function (f, i) { beep(f, i * 0.13, 0.34, 'sine', 0.14); });
  }

  /* ---------- level lifecycle ---------- */

  function freshState(levelIndex) {
    return {
      levelIndex: levelIndex,
      found: {},            /* difference id -> true */
      foundCount: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      mistakes: 0,
      hintsLeft: HINTS_PER_LEVEL,
      hintsUsed: 0,
      elapsed: 0,           /* seconds, ticked by the timer */
      running: false,
      complete: false,
      hintId: null,         /* difference currently ringed by a hint */
      cursor: { x: 400, y: 300, visible: false },
      flashes: [],          /* transient marks: {kind, x, y, board, text} */
      frozen: false         /* staged screenshot mode: no ticking */
    };
  }

  function level() { return LEVELS[state.levelIndex]; }

  function startLevel(levelIndex) {
    state = freshState(levelIndex);
    els.overlay.hidden = true;
    renderBoards();
    renderTabs();
    setMessage('Level ' + (levelIndex + 1) + ' — ' + level().name + '. Seven differences hide between the twins.');
    startTimer();
    renderHud();
  }

  function startTimer() {
    stopTimer();
    state.running = true;
    timerId = window.setInterval(function () {
      if (!state.running || state.complete || state.frozen) return;
      state.elapsed += 1;
      renderClock();
    }, 1000);
  }

  function stopTimer() {
    if (timerId !== null) window.clearInterval(timerId);
    timerId = null;
  }

  /* ---------- rendering ---------- */

  function renderTabs() {
    els.tabs.innerHTML = '';
    LEVELS.forEach(function (lv, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-tab';
      btn.setAttribute('aria-selected', i === state.levelIndex ? 'true' : 'false');
      btn.innerHTML = (i + 1) + ' · ' + lv.name +
        (i === state.levelIndex ? '<span class="tab-count">' + state.foundCount + '/7</span>' : '');
      btn.addEventListener('click', function () { ensureAudio(); startLevel(i); btn.blur(); });
      els.tabs.appendChild(btn);
    });
  }

  function renderBoards() {
    els.boardA.innerHTML = level().draw(false, 'a') + overlaySvg('A');
    els.boardB.innerHTML = level().draw(true, 'b') + overlaySvg('B');
    els.nameA.textContent = level().name;
    els.nameB.textContent = level().name;
  }

  function markerFor(diff, board) {
    if (board === 'A' && diff.markerA) return diff.markerA;
    if (board === 'B' && diff.markerB) return diff.markerB;
    return diff.spots[0];
  }

  function goldMarker(x, y, pop) {
    var bx = x + 30, by = y - 30;
    return '<g class="' + (pop ? 'marker-pop' : '') + '">' +
      '<circle class="marker-ring-under" cx="' + x + '" cy="' + y + '" r="40"/>' +
      '<circle class="marker-ring" cx="' + x + '" cy="' + y + '" r="40"/>' +
      '<circle class="marker-badge" cx="' + bx + '" cy="' + by + '" r="15"/>' +
      '<path class="marker-check" d="M' + (bx - 7) + ' ' + by + ' l5 5 l9 -10"/></g>';
  }

  function overlaySvg(board) {
    var parts = ['<svg class="overlay" viewBox="0 0 800 600" aria-hidden="true">'];
    level().differences.forEach(function (diff) {
      if (state.found[diff.id]) {
        var m = markerFor(diff, board);
        parts.push(goldMarker(m[0], m[1], state.justFound === diff.id));
      } else if (state.hintId === diff.id) {
        var h = markerFor(diff, board);
        parts.push('<circle class="hint-ring" cx="' + h[0] + '" cy="' + h[1] + '" r="50"/>');
      }
    });
    state.flashes.forEach(function (f) {
      if (f.board !== board) return;
      if (f.kind === 'miss') {
        parts.push('<path class="miss-x" d="M' + (f.x - 17) + ' ' + (f.y - 17) + ' L' + (f.x + 17) + ' ' + (f.y + 17) +
          ' M' + (f.x + 17) + ' ' + (f.y - 17) + ' L' + (f.x - 17) + ' ' + (f.y + 17) + '"/>');
      } else if (f.kind === 'points') {
        parts.push('<text class="score-float" x="' + f.x + '" y="' + (f.y - 52) + '">' + f.text + '</text>');
      }
    });
    if (state.cursor.visible && !state.complete) {
      parts.push('<circle class="cursor-ring" cx="' + state.cursor.x + '" cy="' + state.cursor.y + '" r="36"/>' +
        '<ellipse class="cursor-flame" cx="' + state.cursor.x + '" cy="' + (state.cursor.y - 44) + '" rx="8" ry="11"/>');
    }
    parts.push('</svg>');
    return parts.join('');
  }

  function refreshOverlays() {
    /* redraw only the overlay layer of each board, keeping the scene */
    [['A', els.boardA], ['B', els.boardB]].forEach(function (pair) {
      var old = pair[1].querySelector('svg.overlay');
      var holder = document.createElement('div');
      holder.innerHTML = overlaySvg(pair[0]);
      pair[1].replaceChild(holder.firstChild, old);
    });
  }

  function formatTime(seconds) {
    var m = Math.floor(seconds / 60);
    var s = seconds % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function renderClock() {
    els.clock.textContent = formatTime(state.elapsed);
    els.clock.className = state.elapsed > level().par ? 'over-par' : '';
    els.parLabel.textContent = '/ par ' + formatTime(level().par);
  }

  function renderHud() {
    els.diffLeft.textContent = String(level().differences.length - state.foundCount);
    var dots = '';
    for (var i = 0; i < level().differences.length; i++) {
      dots += '<i class="' + (i < state.foundCount ? 'on' : '') + '"></i>';
    }
    els.dots.innerHTML = dots;
    els.score.textContent = String(state.score);
    els.streak.textContent = 'streak ×' + state.streak;
    els.mistakes.textContent = String(state.mistakes);
    els.hintsLabel.textContent = state.hintsLeft + (state.hintsLeft === 1 ? ' hint left' : ' hints left');
    els.hintButton.disabled = state.hintsLeft <= 0 || state.complete;
    renderClock();
    renderTabs();
  }

  function setMessage(text) { els.message.textContent = text; }

  /* ---------- marking a spot ---------- */

  function nearestDifference(x, y) {
    var best = null;
    var bestDist = Infinity;
    level().differences.forEach(function (diff) {
      if (state.found[diff.id]) return;
      diff.spots.forEach(function (spot) {
        var d = Math.hypot(x - spot[0], y - spot[1]);
        if (d < bestDist) { bestDist = d; best = diff; }
      });
    });
    return bestDist <= HIT_RADIUS ? best : null;
  }

  function addFlash(flash, ttl) {
    state.flashes.push(flash);
    refreshOverlays();
    window.setTimeout(function () {
      var i = state.flashes.indexOf(flash);
      if (i >= 0) state.flashes.splice(i, 1);
      refreshOverlays();
    }, ttl);
  }

  function markSpot(x, y, board) {
    if (state.complete) return;
    ensureAudio();
    var diff = nearestDifference(x, y);
    if (diff) {
      state.found[diff.id] = true;
      state.foundCount += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      var points = 100 + 15 * (state.streak - 1);
      state.score += points;
      if (state.hintId === diff.id) state.hintId = null;
      state.justFound = diff.id;
      var spot = markerFor(diff, board);
      addFlash({ kind: 'points', x: spot[0], y: spot[1], board: board, text: '+' + points }, 1150);
      soundFound(state.streak);
      var left = level().differences.length - state.foundCount;
      setMessage(diff.label + '. ' + (left === 0 ? 'That was the last one!' : left + ' to go.'));
      refreshOverlays();
      window.setTimeout(function () { state.justFound = null; refreshOverlays(); }, 500);
      renderHud();
      if (left === 0) completeLevel();
    } else {
      state.mistakes += 1;
      state.streak = 0;
      state.score = Math.max(0, state.score - 25);
      addFlash({ kind: 'miss', x: x, y: y, board: board }, 750);
      addFlash({ kind: 'points', x: x, y: y, board: board, text: '−25' }, 900);
      var boardEl = board === 'A' ? els.boardA : els.boardB;
      boardEl.classList.remove('shake');
      void boardEl.offsetWidth;
      boardEl.classList.add('shake');
      soundMiss();
      setMessage('No difference there — the twins agree on that spot. −25');
      renderHud();
    }
  }

  function useHint() {
    if (state.complete || state.hintsLeft <= 0) return;
    ensureAudio();
    var remaining = level().differences.filter(function (d) { return !state.found[d.id]; });
    if (!remaining.length) return;
    /* hint the first unfound difference in level order: predictable, no luck */
    var target = remaining[0];
    state.hintsLeft -= 1;
    state.hintsUsed += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 40);
    state.hintId = target.id;
    soundHint();
    setMessage('A lantern glows where one secret hides. −40');
    refreshOverlays();
    renderHud();
    window.setTimeout(function () {
      if (state.hintId === target.id) { state.hintId = null; refreshOverlays(); }
    }, 3600);
  }

  function completeLevel() {
    state.complete = true;
    state.hintId = null;
    var underPar = Math.max(0, level().par - state.elapsed);
    var timeBonus = underPar * 2;
    state.score += timeBonus;
    var stars = 1;
    if (state.mistakes <= 4) stars = 2;
    if (state.mistakes <= 1 && state.hintsUsed === 0) stars = 3;
    if (underPar > 0 && stars < 3 && state.mistakes <= 2) stars += 0; /* par alone earns points, not stars */
    soundWin();
    els.completeKicker.textContent = state.levelIndex === LEVELS.length - 1 ? 'All three levels complete' : 'Level complete';
    els.completeTitle.textContent = level().name;
    var starHtml = '';
    for (var i = 0; i < 3; i++) {
      starHtml += '<span class="' + (i < stars ? 'star-on' : 'star-off') + '">★</span>';
    }
    els.stars.innerHTML = starHtml;
    els.stars.setAttribute('aria-label', stars + ' of 3 stars');
    els.breakdown.innerHTML =
      '<div><dt>Time</dt><dd>' + formatTime(state.elapsed) + ' (par ' + formatTime(level().par) + ')</dd></div>' +
      '<div><dt>Time bonus</dt><dd>+' + timeBonus + '</dd></div>' +
      '<div><dt>Best streak</dt><dd>×' + state.bestStreak + '</dd></div>' +
      '<div><dt>Mistakes · hints</dt><dd>' + state.mistakes + ' · ' + state.hintsUsed + '</dd></div>' +
      '<div class="total"><dt>Score</dt><dd>' + state.score + '</dd></div>';
    els.next.textContent = state.levelIndex === LEVELS.length - 1 ? 'Play again from Harbor Dawn' : 'Next level →';
    els.overlay.hidden = false;
    setMessage('Every difference found. The lanterns can rest — for now.');
    refreshOverlays();
    renderHud();
  }

  /* ---------- input ---------- */

  function boardPoint(event, boardEl) {
    var rect = boardEl.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * 800,
      y: (event.clientY - rect.top) / rect.height * 600
    };
  }

  [['A', els.boardA], ['B', els.boardB]].forEach(function (pair) {
    pair[1].addEventListener('click', function (event) {
      var p = boardPoint(event, pair[1]);
      state.cursor.x = Math.round(p.x);
      state.cursor.y = Math.round(p.y);
      markSpot(p.x, p.y, pair[0]);
    });
  });

  /* blur after activation so a following Enter marks with the lantern ring
     instead of re-pressing the focused button */
  els.hintButton.addEventListener('click', function () { useHint(); els.hintButton.blur(); });
  els.replay.addEventListener('click', function () { ensureAudio(); startLevel(state.levelIndex); els.replay.blur(); });
  els.next.addEventListener('click', function () {
    ensureAudio();
    startLevel((state.levelIndex + 1) % LEVELS.length);
    els.next.blur();
  });

  document.addEventListener('keydown', function (event) {
    var key = event.key;
    var step = event.shiftKey ? 12 : 42;
    var moved = true;
    if (key === 'ArrowLeft') state.cursor.x -= step;
    else if (key === 'ArrowRight') state.cursor.x += step;
    else if (key === 'ArrowUp') state.cursor.y -= step;
    else if (key === 'ArrowDown') state.cursor.y += step;
    else moved = false;

    if (moved) {
      event.preventDefault();
      state.cursor.x = Math.max(20, Math.min(780, state.cursor.x));
      state.cursor.y = Math.max(20, Math.min(580, state.cursor.y));
      state.cursor.visible = true;
      refreshOverlays();
      return;
    }
    if (key === 'Enter' || key === ' ') {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
      event.preventDefault();
      state.cursor.visible = true;
      markSpot(state.cursor.x, state.cursor.y, 'A');
    } else if (key === 'h' || key === 'H') {
      useHint();
    } else if (key === 'r' || key === 'R') {
      ensureAudio();
      startLevel(state.levelIndex);
    } else if (key >= '1' && key <= '3') {
      ensureAudio();
      startLevel(Number(key) - 1);
    }
  });

  /* ---------- staged screenshot modes (?shot=found|level2|level3|win) ----------
     Deterministic tableaus for the entry screenshots: fixed finds, score and
     clock, timer frozen. Normal play never takes this path. */

  function stageShot(mode) {
    var plans = {
      found: { level: 0, foundIds: ['stripes', 'sail', 'buoy'], score: 345, streak: 3, mistakes: 1, hintsLeft: 3, elapsed: 48,
        message: 'The buoy turned blue. 4 to go.' },
      level2: { level: 1, foundIds: ['awning', 'apples'], score: 215, streak: 2, mistakes: 0, hintsLeft: 3, elapsed: 35,
        message: 'The apples turned green. 5 to go.' },
      level3: { level: 2, foundIds: ['moon', 'owl'], score: 215, streak: 2, mistakes: 0, hintsLeft: 3, elapsed: 41,
        message: 'The owl closed its eyes. 5 to go.' },
      win: { level: 0, foundIds: null, score: 0, streak: 7, mistakes: 1, hintsLeft: 3, elapsed: 96, message: '' }
    };
    var plan = plans[mode];
    if (!plan) return false;
    startLevel(plan.level);
    state.frozen = true;
    state.elapsed = plan.elapsed;
    state.mistakes = plan.mistakes;
    state.hintsLeft = plan.hintsLeft;
    state.streak = plan.streak;
    state.bestStreak = plan.streak;
    var ids = plan.foundIds || level().differences.map(function (d) { return d.id; });
    ids.forEach(function (id) { state.found[id] = true; });
    state.foundCount = ids.length;
    if (mode === 'win') {
      /* 7 finds with a growing streak, one miss, then the par bonus */
      state.score = 100 + 115 + 130 + 145 + 160 + 175 + 190 - 25;
      refreshOverlays();
      completeLevel();
    } else {
      state.score = plan.score;
      setMessage(plan.message);
      refreshOverlays();
      renderHud();
    }
    return true;
  }

  /* ---------- boot ---------- */

  var shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot || !stageShot(shot)) startLevel(0);

  /* a small handle for automated play-testing */
  window.TWIN_LANTERNS_GAME = {
    state: function () { return state; },
    startLevel: startLevel,
    markSpot: markSpot,
    useHint: useHint
  };
})();
