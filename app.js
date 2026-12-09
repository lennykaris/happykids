/**
 * Happy Kids (Demo Site) — Client-side interactivity & Supabase volunteer submission
 */

// ---------------------------------------------------------------------------
// 1. Supabase Configuration (Replace with your project URL & anon key)
// ---------------------------------------------------------------------------
const SUPABASE_CONFIG = {
  url: 'https://YOUR_PROJECT_ID.supabase.co',
  anonKey: 'YOUR_SUPABASE_ANON_KEY',
  table: 'volunteers',
};

const isSupabaseConfigured = () =>
  !SUPABASE_CONFIG.url.includes('YOUR_PROJECT_ID') &&
  !SUPABASE_CONFIG.anonKey.includes('YOUR_SUPABASE_ANON_KEY');

// ---------------------------------------------------------------------------
// 2. Donation Box State & Impact Message
// ---------------------------------------------------------------------------
const donationState = {
  amount: 1000,
  frequency: 'once', // 'once' | 'monthly'
};

const impactCopyByAmount = {
  500: '1 month of books for one child',
  1000: '2 months of books for one child',
  2500: 'a full school uniform and shoes for one child',
  6000: 'a full term of school fees for one child',
};

const formatKes = (amount) => `KES ${Number(amount).toLocaleString('en-KE')}`;

function getImpactSentence(amount, frequency) {
  const cleanAmount = Math.max(0, Math.round(Number(amount) || 0));
  if (cleanAmount <= 0) {
    return 'Enter an amount in KES to see what your gift pays for.';
  }

  const suffix = frequency === 'monthly' ? ' every month.' : '.';
  if (impactCopyByAmount[cleanAmount]) {
    return `Your ${formatKes(cleanAmount)} buys ${impactCopyByAmount[cleanAmount]}${suffix}`;
  }

  if (cleanAmount >= 6000) {
    const terms = Math.floor(cleanAmount / 6000);
    return `Your ${formatKes(cleanAmount)} covers ${terms} ${terms === 1 ? 'full term' : 'full terms'} of school fees${suffix}`;
  }

  if (cleanAmount >= 500) {
    const months = Math.floor(cleanAmount / 500);
    return `Your ${formatKes(cleanAmount)} buys ${months} ${months === 1 ? 'month' : 'months'} of books for one child${suffix}`;
  }

  return `Your ${formatKes(cleanAmount)} goes directly toward exercise books and pencils for one child${suffix}`;
}

function updateDonationUI() {
  const impactBanner = document.getElementById('donation-impact-banner');
  const mpesaAmount = document.getElementById('mpesa-amount-display');
  const cardAmount = document.getElementById('card-amount-display');

  const formatted = donationState.amount > 0 ? formatKes(donationState.amount) : 'KES 0';
  if (impactBanner) {
    impactBanner.textContent = getImpactSentence(donationState.amount, donationState.frequency);
  }
  if (mpesaAmount) {
    mpesaAmount.textContent = formatted;
  }
  if (cardAmount) {
    cardAmount.textContent = formatted;
  }
}

function initDonationBox() {
  const freqButtons = document.querySelectorAll('.freq-btn');
  const presetButtons = document.querySelectorAll('.amount-card[data-amount]');
  const customInput = document.getElementById('custom-amount');
  const customWrap = document.querySelector('.amount-custom-wrap');
  const copyBtn = document.getElementById('copy-paybill-btn');
  const copyFeedback = document.getElementById('copy-feedback');
  const paybillEl = document.getElementById('paybill-number');
  const cardDemoBtn = document.getElementById('card-placeholder-btn');
  const cardDemoMsg = document.getElementById('card-placeholder-msg');

  freqButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      donationState.frequency = btn.dataset.frequency === 'monthly' ? 'monthly' : 'once';
      freqButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateDonationUI();
    });
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = Number(btn.dataset.amount);
      donationState.amount = value;

      presetButtons.forEach((b) => {
        const selected = b === btn;
        b.classList.toggle('is-selected', selected);
        b.setAttribute('aria-pressed', String(selected));
      });

      if (customWrap) customWrap.classList.remove('is-selected');
      if (customInput) customInput.value = '';
      updateDonationUI();
    });
  });

  if (customInput) {
    customInput.addEventListener('input', () => {
      const digitsOnly = customInput.value.replace(/\D/g, '');
      if (customInput.value !== digitsOnly) {
        customInput.value = digitsOnly;
      }

      presetButtons.forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-pressed', 'false');
      });
      if (customWrap) customWrap.classList.add('is-selected');

      donationState.amount = digitsOnly ? Number(digitsOnly) : 0;
      updateDonationUI();
    });
  }

  if (copyBtn && paybillEl) {
    copyBtn.addEventListener('click', async () => {
      const paybill = paybillEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(paybill);
        if (copyFeedback) copyFeedback.textContent = `Paybill ${paybill} copied.`;
      } catch {
        if (copyFeedback) copyFeedback.textContent = `Paybill: ${paybill}`;
      }
      setTimeout(() => {
        if (copyFeedback) copyFeedback.textContent = '';
      }, 3500);
    });
  }

  if (cardDemoBtn && cardDemoMsg) {
    cardDemoBtn.addEventListener('click', () => {
      cardDemoMsg.textContent = 'Card checkout placeholder: connect Paystack or Flutterwave here before launch.';
    });
  }

  // "Ways to help" action buttons
  document.querySelectorAll('[data-help-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.helpAction;
      if (action === 'donate-once' || action === 'sponsor-monthly') {
        const targetFreq = action === 'sponsor-monthly' ? 'monthly' : 'once';
        const freqBtn = document.querySelector(`.freq-btn[data-frequency="${targetFreq}"]`);
        if (freqBtn) freqBtn.click();
        document.getElementById('donate')?.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'volunteer-tutor' || action === 'give-items') {
        const offerSelect = document.getElementById('vol-offer');
        if (offerSelect) {
          offerSelect.value =
            action === 'volunteer-tutor'
              ? 'Tutoring at the Saturday study club'
              : 'Donating or collecting books and uniforms';
        }
        document.getElementById('volunteer')?.scrollIntoView({ behavior: 'smooth' });
        document.getElementById('vol-name')?.focus({ preventScroll: true });
      }
    });
  });

  // Annual report placeholder link feedback
  const reportLink = document.getElementById('annual-report-link');
  if (reportLink) {
    reportLink.addEventListener('click', (e) => {
      e.preventDefault();
      reportLink.textContent = '2025 Annual Report PDF will be linked here before launch.';
    });
  }

  updateDonationUI();
}

// ---------------------------------------------------------------------------
// 3. Accessible Form Validation (:user-invalid + ARIA Sync + Fallback)
// ---------------------------------------------------------------------------
function initAccessibleValidation(form) {
  if (!form) return;

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);

  let announceTimer;
  let announcedField;

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy
      .querySelectorAll('[role="img"][aria-label]')
      .forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 500);
  };

  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const isFieldInvalid = (el) => {
    if (supportsUserInvalid) return el.matches(':user-invalid');
    const state = dirtyState.get(el);
    return Boolean(state?.hasBlurred && !el.validity.valid);
  };

  const syncField = (el, announce = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    const invalid = isFieldInvalid(el);

    if (!supportsUserInvalid && dirtyState.get(el)?.hasBlurred) {
      el.classList.toggle('user-invalid-fallback', !el.validity.valid);
      el.classList.toggle('user-valid-fallback', el.validity.valid);
    }

    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  form.querySelectorAll('input, select, textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
  });

  form.addEventListener(
    'blur',
    (e) => {
      const el = e.target;
      if (!el.matches?.('input, select, textarea')) return;
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      if (state.hasInteracted) state.hasBlurred = true;
      dirtyState.set(el, state);
      syncField(el, true);
    },
    true
  );

  form.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.matches?.('input, select, textarea')) return;
    const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
    state.hasInteracted = true;
    dirtyState.set(el, state);
    syncField(el, false);
  });

  form.addEventListener(
    'change',
    (e) => {
      const el = e.target;
      if (!el.matches?.('input, select, textarea')) return;
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      state.hasBlurred = true;
      dirtyState.set(el, state);
      syncField(el, true);
    },
    true
  );

  form.addEventListener(
    'invalid',
    (e) => {
      const el = e.target;
      dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
      announced.add(el);
      syncField(el, false);
    },
    true
  );

  form.addEventListener('reset', () => {
    setTimeout(() => {
      [...form.elements].forEach((el) => {
        dirtyState.delete(el);
        el.classList?.remove('user-invalid-fallback', 'user-valid-fallback');
        if (el.matches?.('input, select, textarea')) {
          el.setAttribute('aria-invalid', 'false');
          linkError(el, false);
        }
      });
    });
  });

  return {
    forceValidateAll() {
      const fields = [...form.querySelectorAll('input, select, textarea')];
      let firstInvalid = null;
      fields.forEach((el) => {
        el.value = el.value.trim();
        dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        if (!el.checkValidity()) {
          if (!firstInvalid) firstInvalid = el;
          syncField(el, false);
        } else {
          syncField(el, false);
        }
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return false;
      }
      return true;
    },
  };
}

// ---------------------------------------------------------------------------
// 4. Volunteer Form Submission -> Supabase
// ---------------------------------------------------------------------------
async function saveVolunteerToSupabase(payload) {
  if (!isSupabaseConfigured()) {
    // Graceful local pitch/demo fallback until real Supabase credentials are added
    await new Promise((resolve) => setTimeout(resolve, 350));
    return { ok: true, mode: 'demo' };
  }

  const endpoint = `${SUPABASE_CONFIG.url.replace(/\/$/, '')}/rest/v1/${SUPABASE_CONFIG.table}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_CONFIG.anonKey,
      Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Supabase error: ${response.status}`);
  }
  return { ok: true, mode: 'supabase' };
}

function initVolunteerForm() {
  const form = document.getElementById('volunteer-form');
  const submitBtn = document.getElementById('vol-submit-btn');
  const statusEl = document.getElementById('vol-form-status');
  if (!form || !submitBtn || !statusEl) return;

  const validator = initAccessibleValidation(form);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusEl.hidden = true;
    statusEl.className = 'form-status';

    const valid = validator.forceValidateAll();
    if (!valid) return;

    const formData = new FormData(form);
    const payload = {
      name: String(formData.get('name') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      offer: String(formData.get('offer') || '').trim(),
      availability: String(formData.get('availability') || '').trim(),
    };

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';

    try {
      await saveVolunteerToSupabase(payload);
      form.reset();
      statusEl.textContent = 'Thank you. We will call you within 48 hours.';
      statusEl.classList.add('is-success');
      statusEl.hidden = false;
    } catch {
      statusEl.textContent = 'We could not send your form right now. Please try again or call us directly.';
      statusEl.classList.add('is-error');
      statusEl.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
}

// ---------------------------------------------------------------------------
// 5. Sticky Mobile Donate Button Visibility
// ---------------------------------------------------------------------------
function initStickyMobileDonate() {
  const stickyBar = document.getElementById('mobile-sticky-donate');
  const donateSection = document.getElementById('donate');
  if (!stickyBar || !donateSection || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const isVisible = entries.some((entry) => entry.isIntersecting);
      stickyBar.classList.toggle('is-hidden', isVisible);
    },
    { threshold: 0.15 }
  );

  observer.observe(donateSection);
}

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initDonationBox();
  initVolunteerForm();
  initStickyMobileDonate();
});
