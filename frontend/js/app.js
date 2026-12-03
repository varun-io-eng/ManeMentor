/* ============================================
   ManeMentor — Application Logic
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initProgressRing();
  initTimeline();
  animateStats();
  initRefillDefaults();
});

// =========================================
// NAVIGATION
// =========================================

function showSection(sectionId) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));

  const target = document.getElementById(sectionId);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('.nav-btn[data-section]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.section === sectionId);
  });
}

function toggleMobileMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

// =========================================
// HERO INTERACTIVE PREVIEW DOSSIER
// =========================================

const heroPreviews = {
  1: {
    phase: 'Initial Phase',
    warning: false,
    percent: '6%',
    title: 'Foundation & Daily Rhythm',
    desc: 'Establish your evening serum and morning gummy habit. Follicles begin absorbing active nutrients.',
    alertTitle: 'Clinical Note',
    alertText: 'Keep your kit beside your toothbrush—pairing it with an existing habit boosts adherence past 85%.'
  },
  3: {
    phase: 'Shedding Window',
    warning: true,
    percent: '19%',
    title: 'Temporary Follicle Turnover',
    desc: 'Weak, resting hairs release so stronger strands can emerge. Many men mistake this for failure and quit here.',
    alertTitle: 'Expect This In Week 3',
    alertText: 'Short-term shedding is a healthy signal of follicular renewal—not regression. Stay on schedule.'
  },
  8: {
    phase: 'Stabilization',
    warning: false,
    percent: '50%',
    title: 'Early Density Signals',
    desc: 'Daily fall typically slows in the shower drain and on your pillow. Fine vellus hairs begin surfacing.',
    alertTitle: 'Checkpoint',
    alertText: 'Compare a natural-light crown photo from Day 1 against today to spot subtle coverage gains.'
  },
  12: {
    phase: 'Visible Progress',
    warning: false,
    percent: '75%',
    title: 'Measurable Thickness',
    desc: 'Consistent routines compound here. Hair shafts feel fuller and shedding settles into a steady baseline.',
    alertTitle: 'Continuity',
    alertText: 'Keep an uninterrupted supply—refill alerts trigger 5 days before depletion to prevent gaps.'
  }
};

function setHeroPreview(week, btn) {
  const data = heroPreviews[week];
  if (!data) return;

  document.querySelectorAll('.preview-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const pill = document.getElementById('previewPhaseTag');
  const alertBox = document.getElementById('previewAlert');

  pill.textContent = data.phase;
  pill.classList.toggle('is-warning', data.warning);
  alertBox.classList.toggle('is-copper', data.warning);

  document.getElementById('previewPercent').textContent = data.percent;
  document.getElementById('previewTitle').textContent = data.title;
  document.getElementById('previewDesc').textContent = data.desc;
  document.getElementById('previewAlertTitle').textContent = data.alertTitle;
  document.getElementById('previewAlertText').textContent = data.alertText;
}

// =========================================
// ANIMATED STATS
// =========================================

function animateStats() {
  const counters = document.querySelectorAll('.stat-number[data-count]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        animateCount(el, target);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(c => observer.observe(c));
}

function animateCount(el, target) {
  let current = 0;
  const step = Math.max(1, target / 32);
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.round(current);
  }, 28);
}

// =========================================
// QUIZ LOGIC
// =========================================

let currentQuestion = 1;
const totalQuestions = 5;

function nextQuestion() {
  const currentQ = document.querySelector(`.quiz-question[data-q="${currentQuestion}"]`);
  const selected = currentQ.querySelector('input:checked');

  if (!selected) {
    const options = currentQ.querySelector('.options');
    options.style.animation = 'none';
    options.offsetHeight;
    options.style.animation = 'shake 0.45s ease';
    return;
  }

  if (currentQuestion < totalQuestions) {
    currentQuestion++;
    updateQuizUI();
  } else {
    submitQuiz();
  }
}

function prevQuestion() {
  if (currentQuestion > 1) {
    currentQuestion--;
    updateQuizUI();
  }
}

function updateQuizUI() {
  document.querySelectorAll('.quiz-question').forEach(q => q.classList.remove('active'));
  document.querySelector(`.quiz-question[data-q="${currentQuestion}"]`).classList.add('active');

  const progress = (currentQuestion / totalQuestions) * 100;
  document.getElementById('quizProgressBar').style.width = progress + '%';
  document.getElementById('quizProgressText').textContent = `Question ${currentQuestion} of ${totalQuestions}`;

  document.getElementById('prevBtn').disabled = currentQuestion === 1;
  document.getElementById('nextBtn').textContent = currentQuestion === totalQuestions ? 'View Protocol →' : 'Continue →';
}

async function submitQuiz() {
  const answers = [];
  for (let i = 1; i <= totalQuestions; i++) {
    const selected = document.querySelector(`input[name="q${i}"]:checked`);
    answers.push(selected ? parseInt(selected.value, 10) : 0);
  }

  try {
    const res = await fetch('/api/assess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers })
    });
    if (!res.ok) throw new Error('Assessment API error');
    const data = await res.json();
    showResults(data);
  } catch (err) {
    const score = answers.reduce((a, b) => a + b, 0);
    const stages = {
      stage1: {
        name: 'Stage 1 – Early Thinning',
        description: 'Minor hair fall with subtle temple or density shifts. This is the optimal window for non-prescription intervention.',
        recommendedKit: 'Stage 1 Hairfall Kit',
        kitContents: ['Biotin Hair Gummies (60 count)', 'Anti-Hairfall Shampoo (200ml)', 'Scalp Serum with Redensyl (50ml)'],
        timeline: '8–16 weeks for noticeable density and reduced fall',
        tips: [
          'Take gummies at the same hour daily',
          'Massage scalp serum for 2 minutes before bed',
          'Use shampoo 3–4 times weekly',
          'Log weekly photos in natural overhead light'
        ]
      },
      stage2: {
        name: 'Stage 2 – Moderate Thinning',
        description: 'Noticeable thinning across the crown and temples with emerging scalp visibility.',
        recommendedKit: 'Stage 2 Hairfall Kit',
        kitContents: ['Biotin Hair Gummies (60 count)', 'Minoxidil 5% Topical Solution (60ml)', 'Anti-Hairfall Shampoo (200ml)', 'DHT Blocker Supplement'],
        timeline: '12–24 weeks for visible regrowth and thickening',
        tips: [
          'Apply Minoxidil onto a clean, dry scalp twice daily',
          'Consistency drives outcomes—avoid skipped applications',
          'Expect brief shedding between weeks 2 and 4',
          'Take DHT support alongside a meal'
        ]
      },
      stage3: {
        name: 'Stage 3 – Advanced Thinning',
        description: 'Established hair loss with clearly visible scalp areas requiring clinical-grade support.',
        recommendedKit: 'Stage 3 Advanced Kit',
        kitContents: ['Finasteride 1mg (prescription)', 'Minoxidil 5% (60ml)', 'Biotin Gummies (60 count)', 'Derma Roller (0.5mm)', 'Anti-Hairfall Shampoo (200ml)'],
        timeline: '16–32 weeks with disciplined daily adherence',
        tips: [
          'Consult a Man Matters dermatologist before starting Finasteride',
          'Use the derma roller gently once per week',
          'Wait 24 hours after derma rolling before applying Minoxidil',
          'Track progress monthly rather than day-to-day'
        ]
      }
    };

    const stage = score <= 8 ? stages.stage1 : score <= 15 ? stages.stage2 : stages.stage3;
    showResults({ stage, score });
  }
}

function showResults(data) {
  const { stage } = data;

  document.getElementById('quizContainer').style.display = 'none';
  document.getElementById('resultsContainer').classList.remove('hidden');

  document.getElementById('resultsBadge').textContent = stage.name.split('–')[0].trim();
  document.getElementById('resultsTitle').textContent = stage.name;
  document.getElementById('resultsDesc').textContent = stage.description;
  document.getElementById('kitName').textContent = stage.recommendedKit;
  document.getElementById('kitTimeline').textContent = stage.timeline;

  const contentsEl = document.getElementById('kitContents');
  contentsEl.innerHTML = stage.kitContents.map(item =>
    `<div class="kit-item">${item}</div>`
  ).join('');

  const tipsEl = document.getElementById('kitTips');
  tipsEl.innerHTML = stage.tips.map(tip => `<li>${tip}</li>`).join('');

  // Sync recommended kit with refill scheduler
  const refillSelect = document.getElementById('refillKitSelect');
  if (refillSelect && stage.recommendedKit) {
    refillSelect.value = stage.recommendedKit;
  }
}

function resetQuiz() {
  currentQuestion = 1;
  document.querySelectorAll('.quiz-question input').forEach(i => (i.checked = false));
  document.getElementById('quizContainer').style.display = 'block';
  document.getElementById('resultsContainer').classList.add('hidden');
  updateQuizUI();
}

// =========================================
// JOURNEY TRACKER
// =========================================

const milestoneIcons = {
  seed: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-9"/><path d="M12 13c0-4 3-7 7-7-1 4-3.5 7-7 7z"/><path d="M12 15c0-3.5-2.5-6-6-6 1 3.5 3 6 6 6z"/></svg>`,
  rhythm: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
  cycle: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
  shield: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  clock: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  trend: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 7l-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/></svg>`,
  check: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></svg>`
};

const milestones = [
  { week: 1, title: 'Getting Started', message: 'Your protocol begins. Focus purely on locking in a repeatable daily routine.', iconKey: 'seed', tip: 'Set a daily phone reminder for your gummies and evening scalp serum.' },
  { week: 2, title: 'Building Consistency', message: 'Your scalp is adapting to the active ingredients. Minor shedding can begin around now.', iconKey: 'rhythm', tip: 'Early shedding signals weak telogen hairs making way for stronger strands.' },
  { week: 3, title: 'Shedding Window', message: 'Noticeable hair fall in week 3 is a normal, documented part of the renewal cycle—do not stop.', iconKey: 'cycle', tip: 'Think of it like pruning: weak strands release so healthier follicles can cycle forward.' },
  { week: 4, title: 'Past the Hump', message: 'Initial shedding typically tapers off around week 4. Stay steady with every dose.', iconKey: 'shield', tip: 'If elevated shedding persists beyond week 5, check in with our specialist chat.' },
  { week: 6, title: 'Subsurface Work', message: 'Hair grows roughly 1 cm per month. Follicles are strengthening beneath the surface.', iconKey: 'clock', tip: 'Take a progress photo today and compare it side-by-side with Day 1.' },
  { week: 8, title: 'First Signals', message: 'Many customers begin spotting reduced drain fall and fine baby hairs around week 8.', iconKey: 'seed', tip: 'Check your pillow and shower drain—less loose hair is your earliest positive indicator.' },
  { week: 10, title: 'Momentum Building', message: 'Follicles are actively responding. Keep daily adherence above 85%.', iconKey: 'trend', tip: 'Consistency compounds fastest right here—avoid skipping doses on busy weekends.' },
  { week: 12, title: 'Visible Progress', message: 'This is the milestone where most men see measurable improvements in density and fullness.', iconKey: 'check', tip: 'Review your Week 1 baseline photo against today to appreciate the cumulative change.' },
  { week: 16, title: 'Strong Baseline', message: 'Hair feels noticeably stronger and thicker. Maintain continuity to protect your gains.', iconKey: 'check', tip: 'Set your refill schedule below so your supply never lapses between cycles.' }
];

function initProgressRing() {
  const svg = document.querySelector('.progress-ring');
  if (!svg) return;

  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
  gradient.setAttribute('id', 'progressGradient');
  gradient.setAttribute('x1', '0%');
  gradient.setAttribute('y1', '0%');
  gradient.setAttribute('x2', '100%');
  gradient.setAttribute('y2', '100%');

  const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
  stop1.setAttribute('offset', '0%');
  stop1.setAttribute('stop-color', '#1D4B3A');

  const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
  stop2.setAttribute('offset', '100%');
  stop2.setAttribute('stop-color', '#B86A42');

  gradient.appendChild(stop1);
  gradient.appendChild(stop2);
  defs.appendChild(gradient);
  svg.insertBefore(defs, svg.firstChild);

  document.getElementById('progressRingFill').setAttribute('stroke', 'url(#progressGradient)');
  updateJourney(1);
}

function jumpToWeek(week) {
  const slider = document.getElementById('weekSlider');
  if (slider) {
    slider.value = week;
    updateJourney(week);
  }
}

function updateJourney(week) {
  week = parseInt(week, 10);

  document.getElementById('currentWeekNum').textContent = week;
  const chatWeekLabel = document.getElementById('chatWeekLabel');
  if (chatWeekLabel) chatWeekLabel.textContent = `Week ${week}`;

  const percent = Math.min(100, Math.round((week / 16) * 100));
  document.getElementById('progressPercent').textContent = percent + '%';

  const ring = document.getElementById('progressRingFill');
  const circumference = 2 * Math.PI * 85;
  const offset = circumference - (percent / 100 * circumference);
  ring.style.strokeDashoffset = offset;

  let milestone = milestones[0];
  for (const m of milestones) {
    if (m.week <= week) milestone = m;
    else break;
  }

  document.getElementById('milestoneIcon').innerHTML = milestoneIcons[milestone.iconKey] || milestoneIcons.seed;
  document.getElementById('milestoneTitle').textContent = milestone.title;
  document.getElementById('milestoneMessage').textContent = milestone.message;
  document.querySelector('.tip-text').textContent = milestone.tip;

  updateTimeline(week);
  checkSymptoms();
}

function initTimeline() {
  const timeline = document.getElementById('journeyTimeline');
  if (!timeline) return;

  timeline.innerHTML = milestones.map(m => `
    <div class="timeline-item" data-week="${m.week}">
      <div class="timeline-dot">${m.week}</div>
      <div class="timeline-week">Week ${m.week}</div>
      <div class="timeline-title">${m.title}</div>
      <div class="timeline-desc">${m.message}</div>
    </div>
  `).join('');
}

function updateTimeline(currentWeek) {
  document.querySelectorAll('.timeline-item').forEach(item => {
    const itemWeek = parseInt(item.dataset.week, 10);
    item.classList.remove('active', 'completed');

    if (itemWeek < currentWeek) {
      item.classList.add('completed');
    } else if (itemWeek === currentWeek || (currentWeek > itemWeek && itemWeek <= currentWeek)) {
      item.classList.add('active');
    }
  });
}

// =========================================
// SYMPTOM CHECKER
// =========================================

function checkSymptoms() {
  const week = parseInt(document.getElementById('weekSlider').value, 10);
  const checked = Array.from(document.querySelectorAll('.symptom-option input:checked')).map(i => i.value);
  const container = document.getElementById('alertsContainer');
  container.innerHTML = '';

  if (checked.includes('increased_shedding')) {
    if (week >= 1 && week <= 4) {
      container.innerHTML += `
        <div class="alert alert-info">
          <h5>Shedding Is Expected In Weeks 2–4</h5>
          <p>Increased shedding right now is a documented phase of follicular renewal. Weak hairs release to clear room for stronger growth and typically settle by week 5.</p>
        </div>
      `;
    } else if (week > 4) {
      container.innerHTML += `
        <div class="alert alert-warning">
          <h5>Extended Shedding — Check With Specialist</h5>
          <p>If noticeable shedding persists past week 5, consult the Man Matters care team or a dermatologist to review your current stage dosage.</p>
        </div>
      `;
    }
  }

  if (checked.includes('no_change') && week >= 4 && week <= 9) {
    container.innerHTML += `
      <div class="alert alert-info">
        <h5>Subsurface Activity Is Underway</h5>
        <p>Hair grows roughly 1 cm a month, so weeks 4–8 often feel quiet visually even while follicles strengthen underneath. Compare weekly photos to spot subtle shifts.</p>
      </div>
    `;
  }

  if (checked.includes('new_growth')) {
    container.innerHTML += `
      <div class="alert alert-info">
        <h5>New Vellus Growth Detected</h5>
        <p>Fine baby hairs indicate active follicle response. Maintain daily consistency so these new strands thicken across the coming months.</p>
      </div>
    `;
  }

  if (checked.includes('less_shedding')) {
    container.innerHTML += `
      <div class="alert alert-info">
        <h5>Reduced Shedding — On Track</h5>
        <p>Fewer loose strands in the drain or on your pillow is one of the earliest signs that your hair cycle is stabilizing.</p>
      </div>
    `;
  }
}

// =========================================
// ADHERENCE TRACKER
// =========================================

function toggleDay(btn) {
  btn.classList.toggle('active');
  updateAdherence();
}

function updateAdherence() {
  const total = 7;
  const active = document.querySelectorAll('.day-btn.active').length;
  const percent = Math.round((active / total) * 100);

  document.getElementById('adherenceFill').style.width = percent + '%';

  let message = '';
  if (percent === 0) message = 'Mark the days you completed your routine this week';
  else if (percent < 50) message = `${percent}% adherence — try anchoring your routine to brushing your teeth`;
  else if (percent < 85) message = `${percent}% adherence — steady progress; aim for 85%+ for optimal response`;
  else if (percent < 100) message = `${percent}% adherence — strong consistency in the optimal therapeutic zone`;
  else message = '100% adherence — full 7/7 week completed';

  document.getElementById('adherenceText').textContent = message;
}

// =========================================
// REFILL CONTINUITY SCHEDULER
// =========================================

function initRefillDefaults() {
  const dateInput = document.getElementById('refillStartDate');
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }
}

async function calculateRefillSchedule() {
  const kitType = document.getElementById('refillKitSelect')?.value || 'Stage 1 Hairfall Kit';
  const startDate = document.getElementById('refillStartDate')?.value || new Date().toISOString().split('T')[0];
  const frequency = document.getElementById('refillCadence')?.value || 'monthly';
  const resultsEl = document.getElementById('refillResults');

  let reminders = [];

  try {
    const res = await fetch('/api/refill-reminder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ startDate, kitType, frequency })
    });
    if (!res.ok) throw new Error('Refill API error');
    const data = await res.json();
    reminders = data.reminders || [];
  } catch (err) {
    const start = new Date(startDate);
    const refillDays = frequency === 'monthly' ? 30 : 60;
    for (let i = 1; i <= 3; i++) {
      const due = new Date(start);
      due.setDate(due.getDate() + refillDays * i);
      const notify = new Date(due);
      notify.setDate(notify.getDate() - 5);
      reminders.push({
        refillNumber: i,
        orderBy: notify.toISOString().split('T')[0],
        expectedDelivery: due.toISOString().split('T')[0]
      });
    }
  }

  resultsEl.classList.remove('hidden');
  resultsEl.innerHTML = reminders.slice(0, 3).map(r => `
    <div class="refill-item">
      <span>Refill #${r.refillNumber} &middot; Order by</span>
      <strong>${r.orderBy}</strong>
    </div>
  `).join('');
}

// =========================================
// AI CHAT
// =========================================

let isWaitingForReply = false;

async function sendMessage() {
  const input = document.getElementById('chatInput');
  const message = input.value.trim();

  if (!message || isWaitingForReply) return;

  addChatMessage(message, 'user');
  input.value = '';
  autoResize(input);

  isWaitingForReply = true;
  document.getElementById('sendBtn').disabled = true;
  const typingId = showTypingIndicator();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        context: {
          currentWeek: parseInt(document.getElementById('weekSlider')?.value || 1, 10)
        }
      })
    });
    const data = await res.json();
    removeTypingIndicator(typingId);
    addChatMessage(data.reply, 'bot');
  } catch (err) {
    removeTypingIndicator(typingId);
    addChatMessage(getOfflineReply(message), 'bot');
  }

  isWaitingForReply = false;
  document.getElementById('sendBtn').disabled = false;
}

function sendQuickMessage(message) {
  document.getElementById('chatInput').value = message;
  sendMessage();
}

function addChatMessage(text, sender) {
  const messagesEl = document.getElementById('chatMessages');
  const avatar = sender === 'bot' ? 'M' : 'You';

  const msgDiv = document.createElement('div');
  msgDiv.className = `chat-message ${sender}`;
  msgDiv.innerHTML = `
    <div class="message-avatar">${avatar}</div>
    <div class="message-content">
      <div class="message-bubble">${formatMessage(text)}</div>
      <div class="message-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
    </div>
  `;

  messagesEl.appendChild(msgDiv);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function formatMessage(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

function showTypingIndicator() {
  const messagesEl = document.getElementById('chatMessages');
  const id = 'typing-' + Date.now();

  const typingDiv = document.createElement('div');
  typingDiv.className = 'chat-message bot';
  typingDiv.id = id;
  typingDiv.innerHTML = `
    <div class="message-avatar">M</div>
    <div class="message-content">
      <div class="message-bubble">
        <div class="typing-indicator">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
  `;

  messagesEl.appendChild(typingDiv);
  messagesEl.scrollTop = messagesEl.scrollHeight;

  return id;
}

function removeTypingIndicator(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function autoResize(textarea) {
  textarea.style.height = 'auto';
  textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
}

function getOfflineReply(message) {
  const lower = message.toLowerCase();

  if (lower.includes('shed') || lower.includes('falling') || lower.includes('hair fall')) {
    return 'Temporary shedding in weeks 2–4 is normal and generally indicates follicular turnover: older, weak hairs release to make room for stronger growth. It typically subsides by week 5. If heavy shedding persists beyond that window, consult a Man Matters dermatologist.';
  }
  if (lower.includes('how long') || lower.includes('result') || lower.includes('when')) {
    return 'For the Stage 1 Hairfall Kit, most customers notice reduced shedding around weeks 8–10 and visible density improvements between weeks 12–16. Hair grows roughly 1 cm per month, so tracking weekly photos helps reveal gradual progress.';
  }
  if (lower.includes('stage') || lower.includes('which kit') || lower.includes('assess')) {
    return 'Open the Assessment tab to complete our five-question intake. Matching the right stage ensures you neither under-treat moderate thinning nor over-treat early hair fall.';
  }
  if (lower.includes('side effect') || lower.includes('safe')) {
    return 'The Stage 1 Kit (biotin gummies, shampoo, Redensyl serum) is drug-free and well-tolerated. Stage 2 and Stage 3 kits include Minoxidil or Finasteride—always review those with a dermatologist first.';
  }
  if (lower.includes('skip') || lower.includes('miss') || lower.includes('forgot')) {
    return 'Missing an occasional day will not derail your progress, though 85%+ consistency delivers the strongest outcomes. Try pairing your routine with brushing your teeth and logging each day inside the Journey tab.';
  }
  if (lower.includes('diet') || lower.includes('food') || lower.includes('eat')) {
    return 'Support your topical kit with adequate protein (eggs, lentils, fish), iron (spinach), zinc (nuts and seeds), and omega-3s, alongside 7–8 hours of sleep and stress management.';
  }

  return 'I am your ManeMentor Care Specialist. Ask me about stage matching, week 2–4 shedding, expected timelines, nutrition, or building daily consistency.';
}

// =========================================
// SHAKE ANIMATION (for quiz validation)
// =========================================
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-6px); }
    40% { transform: translateX(6px); }
    60% { transform: translateX(-4px); }
    80% { transform: translateX(4px); }
  }
`;
document.head.appendChild(style);
