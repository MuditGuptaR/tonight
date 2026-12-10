(function () {
  const cfg = window.DATE_CONFIG;
  const profileSlug = document.body?.dataset?.profile || '';
  const audio = window.SoftAudio;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  const slides = Array.from(document.querySelectorAll('.slide'));
  const progressTrack = document.querySelector('.progress-track');
  const progressFill = document.getElementById('progress-fill');
  const backBtn = document.getElementById('back-btn');
  const soundBtn = document.getElementById('sound-btn');
  const mascotSlot = document.getElementById('mascot-slot');
  const bearSvg = window.BearMascot.mount(mascotSlot);

  let currentSlide = 0;
  let noAttempts = 0;
  let vibeSubmitted = false;
  let perksSubmitted = false;
  const poppedSet = new Set();

  let selectedActivity = cfg.activities.options[0];
  let selectedTimeSlot = cfg.timing.slots[0];

  function sendEvent(type, data = {}) {
    if (window.location.protocol === 'file:') return;
    fetch('/api/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile: profileSlug, type, data }),
      keepalive: true,
    }).catch(() => {});
  }

  function svgEl(markup) {
    const template = document.createElement('template');
    template.innerHTML = markup.trim();
    return template.content.firstElementChild;
  }

  function heartSvg(filled) {
    if (filled) {
      return svgEl(
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>'
      );
    }
    return svgEl(
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>'
    );
  }

  function checkSvg() {
    return svgEl(
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>'
    );
  }

  // Hydrate copy from config.js
  function hydrateContent() {
    document.getElementById('s1-heading').textContent = cfg.opener.heading;
    document.getElementById('s1-body').textContent = cfg.opener.body;
    document.getElementById('s1-cta').textContent = cfg.opener.cta;

    document.getElementById('s2-heading').textContent = cfg.vibeCheck.heading;
    document.getElementById('s2-body').textContent = cfg.vibeCheck.body;
    document.getElementById('s2-cta').textContent = cfg.vibeCheck.cta;

    const photoWrap = document.getElementById('s2-photo-wrap');
    if (cfg.vibeCheck.photoUrl) {
      const photoImg = document.createElement('img');
      photoImg.id = 's2-photo';
      photoImg.src = cfg.vibeCheck.photoUrl;
      photoImg.alt = cfg.vibeCheck.photoCaption || 'A favorite moment together';
      photoWrap.prepend(photoImg);
      document.getElementById('s2-photo-caption').textContent = cfg.vibeCheck.photoCaption || '';
      photoWrap.hidden = false;
    }

    document.getElementById('s3-heading').textContent = cfg.perks.heading;
    document.getElementById('s3-hint').textContent = cfg.perks.hint;
    document.getElementById('s3-cta').textContent = cfg.perks.cta;

    document.getElementById('s4-heading').textContent = cfg.question.heading;
    document.getElementById('s4-subtext').textContent = cfg.question.subtext;
    document.getElementById('yes-label').textContent = cfg.question.yesLabel;
    document.getElementById('no-label').textContent = cfg.question.noInitialLabel;

    document.getElementById('s5-heading').textContent = cfg.activities.heading;
    document.getElementById('s5-subtext').textContent = cfg.activities.subtext;
    document.getElementById('custom-activity-label').textContent = cfg.activities.customLabel;
    document.getElementById('custom-activity-input').placeholder = cfg.activities.customPlaceholder;
    document.getElementById('custom-activity-hint').textContent = cfg.activities.customHint;
    document.getElementById('s5-cta').textContent = cfg.activities.cta;

    document.getElementById('s6-heading').textContent = cfg.timing.heading;
    document.getElementById('s6-subtext').textContent = cfg.timing.subtext;
    document.getElementById('custom-time-label').textContent = cfg.timing.customTimeLabel;
    document.getElementById('custom-time-input').placeholder = cfg.timing.customTimePlaceholder;
    document.getElementById('custom-time-hint').textContent = cfg.timing.customTimeRequiredHint;
    document.getElementById('plan-note-label').textContent = cfg.timing.noteLabel;
    document.getElementById('plan-note-input').placeholder = cfg.timing.notePlaceholder;
    document.getElementById('s6-cta').textContent = cfg.timing.cta;

    document.getElementById('s7-heading').textContent = cfg.celebration.heading;
    document.getElementById('s7-body').textContent = cfg.celebration.body;
    document.getElementById('pass-stamp').textContent = cfg.celebration.passStamp;
    document.getElementById('pass-for').textContent = `${cfg.celebration.passForPrefix} ${cfg.herNickname}`;
    document.getElementById('s7-whatsapp').textContent = cfg.celebration.whatsappCta;
    document.getElementById('s7-copy').textContent = cfg.celebration.copyCta;
    document.getElementById('s7-replay').textContent = cfg.celebration.replayLabel;

    document.getElementById('footer-from').textContent = cfg.yourName;
  }

  // Slide 2: Evening Battery / Vibe Slider
  const vibeRange = document.getElementById('vibe-range');
  const vibeCaption = document.getElementById('vibe-caption');
  const vibePercent = document.getElementById('vibe-percent');

  function getVibeLabel(value) {
    const match = cfg.vibeCheck.levels.find((lvl) => value <= lvl.max);
    return match ? match.label : cfg.vibeCheck.levels[cfg.vibeCheck.levels.length - 1].label;
  }

  function updateVibeUI(value) {
    const val = Number(value);
    vibePercent.textContent = `${val}%`;
    vibeCaption.textContent = getVibeLabel(val);

    if (currentSlide === 1) {
      if (val <= 20) window.BearMascot.setMood(bearSvg, 'chill');
      else if (val <= 50) window.BearMascot.setMood(bearSvg, 'chai');
      else if (val <= 80) window.BearMascot.setMood(bearSvg, 'happy');
      else window.BearMascot.setMood(bearSvg, 'heartEyes');
    }
  }

  vibeRange.value = String(cfg.vibeCheck.initialValue ?? 74);
  updateVibeUI(vibeRange.value);
  vibeRange.addEventListener('input', (e) => {
    updateVibeUI(e.target.value);
  });

  // Slide 3: Pop Date Perks
  function buildPerks() {
    const grid = document.getElementById('bubbles-grid');
    const nextBtn = document.getElementById('bubbles-next-btn');
    const counter = document.getElementById('bubbles-counter');
    const total = cfg.perks.bubbles.length;
    counter.textContent = `0/${total}`;

    cfg.perks.bubbles.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bubble-btn';
      btn.setAttribute('role', 'listitem');
      btn.setAttribute('aria-pressed', 'false');

      const iconWrap = document.createElement('span');
      iconWrap.className = 'bubble-icon';
      iconWrap.appendChild(heartSvg(true));

      const title = document.createElement('span');
      title.className = 'bubble-title';
      title.textContent = item.label;

      const detail = document.createElement('span');
      detail.className = 'bubble-detail';
      detail.textContent = 'Tap to claim';

      btn.append(iconWrap, title, detail);

      btn.addEventListener('click', () => {
        if (!poppedSet.has(idx)) {
          poppedSet.add(idx);
          btn.classList.add('is-popped');
          btn.setAttribute('aria-pressed', 'true');
          detail.textContent = item.detail;
          audio.pop();
          counter.textContent = `${poppedSet.size}/${total}`;
          if (poppedSet.size >= total) {
            nextBtn.disabled = false;
            if (!perksSubmitted) {
              perksSubmitted = true;
              sendEvent('perks_claimed');
            }
          }
        }
      });

      grid.appendChild(btn);
    });
  }

  // Slide 4: Hybrid Dodging + Pleading "No" Button
  const arena = document.getElementById('apology-arena');
  const yesBtn = document.getElementById('yes-btn');
  const noBtn = document.getElementById('no-btn');
  const noLabel = document.getElementById('no-label');
  const s4Subtext = document.getElementById('s4-subtext');

  function rectsOverlap(a, b, margin = 10) {
    return !(
      a.right + margin < b.left ||
      a.left - margin > b.right ||
      a.bottom + margin < b.top ||
      a.top - margin > b.bottom
    );
  }

  function dodgeAndPlead() {
    noAttempts += 1;
    audio.boop();
    if (navigator.vibrate) {
      navigator.vibrate(16);
    }

    sendEvent('no_attempt', { attempt: noAttempts });

    window.BearMascot.setMood(bearSvg, noAttempts >= 2 ? 'cry' : 'plead');
    const lines = cfg.question.pleadingLines;
    const line = lines[Math.min(noAttempts - 1, lines.length - 1)];
    s4Subtext.textContent = line;
    noLabel.textContent = noAttempts >= 4 ? 'Still no?!' : noAttempts >= 2 ? 'Are you sure?' : 'Nope';

    const scale = 1 + Math.min(noAttempts * 0.06, 0.32);
    yesBtn.style.transform = `scale(${scale.toFixed(2)})`;

    noBtn.classList.add('is-roaming');

    const arenaW = arena.clientWidth;
    const arenaH = arena.clientHeight;
    const noWidth = noBtn.offsetWidth;
    const noHeight = noBtn.offsetHeight;
    const pad = 12;

    const maxX = Math.max(pad, arenaW - noWidth - pad);
    const maxY = Math.max(pad, arenaH - noHeight - pad);

    const yW = yesBtn.offsetWidth * scale;
    const yH = yesBtn.offsetHeight * scale;
    const yCx = yesBtn.offsetLeft + yesBtn.offsetWidth / 2;
    const yCy = yesBtn.offsetTop + yesBtn.offsetHeight / 2;
    const yesRel = {
      left: yCx - yW / 2,
      top: yCy - yH / 2,
      right: yCx + yW / 2,
      bottom: yCy + yH / 2,
    };

    const currentX = parseFloat(noBtn.style.left || '0');
    const currentY = parseFloat(noBtn.style.top || '0');

    let best = null;
    let bestScore = -1;

    for (let i = 0; i < 40; i += 1) {
      const candX = pad + Math.random() * (maxX - pad);
      const candY = pad + Math.random() * (maxY - pad);
      const candRect = {
        left: candX,
        top: candY,
        right: candX + noWidth,
        bottom: candY + noHeight,
      };
      if (rectsOverlap(candRect, yesRel, 14)) continue;

      const distFromCurrent = Math.hypot(candX - currentX, candY - currentY);
      if (distFromCurrent > bestScore) {
        bestScore = distFromCurrent;
        best = { x: candX, y: candY };
      }
    }

    if (!best) {
      const topClear = yesRel.top - pad - noHeight;
      const bottomClear = arenaH - pad - noHeight - yesRel.bottom;
      const fallbackY = bottomClear >= topClear ? maxY : pad;
      const fallbackX = currentX < arenaW / 2 ? maxX : pad;
      best = { x: fallbackX, y: fallbackY };
    }

    noBtn.style.left = `${Math.round(best.x)}px`;
    noBtn.style.top = `${Math.round(best.y)}px`;
  }

  noBtn.addEventListener('pointerenter', (e) => {
    if (!isCoarsePointer && e.pointerType === 'mouse') {
      dodgeAndPlead();
    }
  });

  noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    dodgeAndPlead();
  });

  yesBtn.addEventListener('click', () => {
    audio.pop();
    sendEvent('said_yes', { noAttempts });
    goToSlide(4);
  });

  // Slide 5: Single-Select Outing Activity Picker
  const customActivityWrap = document.getElementById('custom-activity-wrap');
  const customActivityInput = document.getElementById('custom-activity-input');
  const customActivityHint = document.getElementById('custom-activity-hint');
  const activityNextBtn = document.getElementById('activity-next-btn');

  function syncActivityState() {
    const isCustom = Boolean(selectedActivity?.isCustom);
    customActivityWrap.hidden = !isCustom;
    const hasCustomText = customActivityInput.value.trim().length > 0;
    const needsCustom = isCustom && !hasCustomText;
    activityNextBtn.disabled = needsCustom;
    customActivityHint.hidden = !needsCustom;
  }

  function buildActivities() {
    const grid = document.getElementById('activity-grid');
    cfg.activities.options.forEach((opt, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'activity-card';
      card.setAttribute('role', 'radio');
      card.setAttribute('aria-checked', String(idx === 0));

      if (opt.badge) {
        const badge = document.createElement('span');
        badge.className = 'activity-badge';
        badge.textContent = opt.badge;
        card.appendChild(badge);
      }

      const head = document.createElement('div');
      head.className = 'activity-card-head';

      const title = document.createElement('span');
      title.className = 'activity-title';
      title.textContent = opt.title;

      const check = checkSvg();
      check.classList.add('activity-check');

      head.append(title, check);

      const desc = document.createElement('span');
      desc.className = 'activity-desc';
      desc.textContent = opt.desc;

      card.append(head, desc);

      card.addEventListener('click', () => {
        selectedActivity = opt;
        audio.tap();
        grid.querySelectorAll('.activity-card').forEach((el) => {
          el.setAttribute('aria-checked', String(el === card));
        });
        syncActivityState();
        if (opt.isCustom) {
          customActivityInput.focus();
        }
        sendEvent('activity_selected', { id: opt.id, title: opt.title });
      });

      grid.appendChild(card);
    });
    syncActivityState();
  }

  customActivityInput.addEventListener('input', syncActivityState);

  // Slide 6: Today Time Picker + Suggestion
  const customTimeInput = document.getElementById('custom-time-input');
  const customTimeHint = document.getElementById('custom-time-hint');
  const planNoteInput = document.getElementById('plan-note-input');
  const confirmPlanBtn = document.getElementById('confirm-plan-btn');

  function syncTimingState() {
    const isCustom = Boolean(selectedTimeSlot?.isCustom);
    const hasCustomTime = customTimeInput.value.trim().length > 0;
    const needsCustomTime = isCustom && !hasCustomTime;
    confirmPlanBtn.disabled = needsCustomTime;
    customTimeHint.hidden = !needsCustomTime;
  }

  function selectTimeSlot(slot, btnEl) {
    const grid = document.getElementById('time-grid');
    selectedTimeSlot = slot;
    grid.querySelectorAll('.time-chip').forEach((chip) => {
      const isMatch = chip === btnEl;
      chip.setAttribute('aria-checked', String(isMatch));
      const svg = chip.querySelector('svg');
      if (svg) svg.style.opacity = isMatch ? '1' : '0.25';
    });
    syncTimingState();
  }

  function buildTimingSlots() {
    const grid = document.getElementById('time-grid');
    cfg.timing.slots.forEach((slot, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'time-chip';
      btn.dataset.slotId = slot.id;
      if (slot.isCustom) btn.classList.add('is-custom');
      if (slot.isFallback) btn.classList.add('is-fallback');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(idx === 0));

      const icon = checkSvg();
      icon.style.opacity = idx === 0 ? '1' : '0.25';
      const label = document.createElement('span');
      label.textContent = slot.label;

      btn.append(icon, label);

      btn.addEventListener('click', () => {
        audio.tap();
        if (!slot.isCustom && !slot.isFallback) {
          customTimeInput.value = '';
        }
        selectTimeSlot(slot, btn);
        if (slot.isCustom || slot.isFallback) {
          customTimeInput.focus();
        }
      });

      grid.appendChild(btn);
    });
    syncTimingState();
  }

  customTimeInput.addEventListener('input', () => {
    const typed = customTimeInput.value.trim();
    if (typed && !selectedTimeSlot?.isCustom && !selectedTimeSlot?.isFallback) {
      const customSlot = cfg.timing.slots.find((s) => s.isCustom);
      const customBtn = customSlot
        ? document.querySelector(`.time-chip[data-slot-id="${customSlot.id}"]`)
        : null;
      if (customSlot && customBtn) {
        selectTimeSlot(customSlot, customBtn);
        return;
      }
    }
    syncTimingState();
  });

  // Slide 7: Date Pass, WhatsApp & Confetti
  function getFinalPlan() {
    const activityText = selectedActivity?.isCustom
      ? customActivityInput.value.trim() || selectedActivity.title
      : selectedActivity?.title || '';

    const typedTime = customTimeInput.value.trim();
    let timeText = selectedTimeSlot?.label || '';
    if (selectedTimeSlot?.isCustom) {
      timeText = typedTime || timeText;
    } else if (typedTime) {
      timeText = selectedTimeSlot?.isFallback
        ? `Tomorrow (${typedTime})`
        : `${timeText} (${typedTime})`;
    }

    const noteText = planNoteInput.value.trim();
    return { activityText, timeText, noteText };
  }

  function getReplyMessage() {
    const { activityText, timeText, noteText } = getFinalPlan();
    const parts = [
      cfg.celebration.whatsappPrefix,
      `Plan: ${activityText}`,
      `When: ${timeText}`,
    ];
    if (noteText) {
      parts.push(`Note: ${noteText}`);
    }
    return parts.join('\n');
  }

  function renderDatePass() {
    const { activityText, timeText, noteText } = getFinalPlan();
    document.getElementById('pass-plan').textContent = activityText;
    document.getElementById('pass-time').textContent = timeText;

    const noteRow = document.getElementById('pass-note-row');
    if (noteText) {
      document.getElementById('pass-note').textContent = noteText;
      noteRow.hidden = false;
    } else {
      noteRow.hidden = true;
    }

    const waBtn = document.getElementById('whatsapp-btn');
    const encoded = encodeURIComponent(getReplyMessage());
    const digits = (cfg.whatsappNumber || '').replace(/\D/g, '');
    waBtn.href = digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }

  function launchConfetti() {
    if (reducedMotion) return;
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#B8383B', '#D9822B', '#F59AA0', '#FFD7B3', '#7C4110'];
    const particles = Array.from({ length: 68 }, () => ({
      x: window.innerWidth * (0.2 + Math.random() * 0.6),
      y: window.innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 9,
      vy: -Math.random() * 9 - 3,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
    }));

    let frame = 0;
    function tick() {
      frame += 1;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = false;

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vRot;
        if (frame > 70) p.alpha = Math.max(0, p.alpha - 0.025);
        if (p.alpha > 0 && p.y < window.innerHeight + 30) alive = true;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        ctx.restore();
      });

      if (alive && frame < 150) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }

    requestAnimationFrame(tick);
  }

  confirmPlanBtn.addEventListener('click', () => {
    const plan = getFinalPlan();
    renderDatePass();
    audio.celebrate();
    sendEvent('plan_confirmed', {
      activityId: selectedActivity?.id || '',
      activity: plan.activityText,
      timeSlotId: selectedTimeSlot?.id || '',
      time: plan.timeText,
      note: plan.noteText,
    });
    goToSlide(6);
    launchConfetti();
  });

  document.getElementById('whatsapp-btn').addEventListener('click', () => {
    sendEvent('whatsapp_clicked', getFinalPlan());
  });

  const copyBtn = document.getElementById('copy-btn');
  copyBtn.addEventListener('click', async () => {
    const msg = getReplyMessage();
    const labelEl = document.getElementById('s7-copy');
    try {
      await navigator.clipboard.writeText(msg);
      audio.tap();
      sendEvent('reply_copied', getFinalPlan());
      labelEl.textContent = cfg.celebration.copiedText;
      setTimeout(() => {
        labelEl.textContent = cfg.celebration.copyCta;
      }, 2200);
    } catch {
      window.prompt('Copy this message:', msg);
    }
  });

  // Slide navigation
  function goToSlide(index) {
    if (index < 0 || index >= slides.length) return;

    if (currentSlide === 1 && index > 1 && !vibeSubmitted) {
      vibeSubmitted = true;
      sendEvent('vibe', {
        vibe: Number(vibeRange.value),
        label: getVibeLabel(Number(vibeRange.value)),
      });
    }

    slides.forEach((slide, idx) => {
      const active = idx === index;
      slide.hidden = !active;
      slide.classList.toggle('is-active', active);
    });

    currentSlide = index;
    const pct = ((index + 1) / slides.length) * 100;
    progressFill.style.width = `${pct.toFixed(1)}%`;
    progressTrack.setAttribute('aria-valuenow', String(index + 1));

    backBtn.hidden = index === 0;

    // Sync Chubby Bear expression to active slide
    const moodBySlide = [
      'wave',
      'chai',
      'chai',
      noAttempts >= 2 ? 'cry' : 'plead',
      'chai',
      'heartEyes',
      'dance',
    ];
    window.BearMascot.setMood(bearSvg, moodBySlide[index] || 'wave');
    if (index === 1) updateVibeUI(vibeRange.value);
  }

  document.querySelectorAll('[data-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.tap();
      goToSlide(currentSlide + 1);
    });
  });

  backBtn.addEventListener('click', () => {
    audio.tap();
    goToSlide(currentSlide - 1);
  });

  soundBtn.addEventListener('click', () => {
    const nextMuted = !audio.isMuted();
    audio.setMuted(nextMuted);
    soundBtn.setAttribute('aria-pressed', String(!nextMuted));
    if (!nextMuted) audio.tap();
  });

  document.getElementById('replay-btn').addEventListener('click', () => {
    noAttempts = 0;
    yesBtn.style.transform = '';
    noBtn.classList.remove('is-roaming');
    noBtn.style.left = '';
    noBtn.style.top = '';
    noLabel.textContent = cfg.question.noInitialLabel;
    s4Subtext.textContent = cfg.question.subtext;
    audio.tap();
    goToSlide(0);
  });

  // Initialize
  hydrateContent();
  buildPerks();
  buildActivities();
  buildTimingSlots();
  goToSlide(0);
  sendEvent('opened');
})();
