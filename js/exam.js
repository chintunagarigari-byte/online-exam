// ============================================================
// exam.js — Exam Taking Engine & Result Display
// ============================================================

// Module-level state for the active exam session
var _exam          = null;   // The exam object currently being taken
var _answers       = {};     // Maps question id → selected option index
var _currentQ      = 0;      // Index of the currently displayed question
var _timerInterval = null;   // setInterval reference for the countdown
var _timeLeft      = 0;      // Seconds remaining


// ============================================================
// START EXAM
// ============================================================

/**
 * Loads an exam and begins the exam session.
 * @param {string} examId - The id of the exam to start.
 */
function startExam(examId) {
  var exam = getExams().find(function(e) { return e.id === examId; });
  if (!exam) return;

  // Reset session state
  _exam     = exam;
  _answers  = {};
  _currentQ = 0;
  _timeLeft = exam.duration * 60;  // Convert minutes to seconds

  // Fill in the header bar
  document.getElementById('exam-title-bar').textContent = exam.title;
  document.getElementById('exam-meta-bar').textContent  =
    exam.subject + ' • ' + exam.questions.length + ' questions • ' + exam.duration + ' min';

  showPage('exam-page');
  renderQuestion();
  renderDots();
  updateProgress();
  startTimer();
}


// ============================================================
// COUNTDOWN TIMER
// ============================================================

/**
 * Starts the countdown timer. Auto-submits when time runs out.
 */
function startTimer() {
  clearInterval(_timerInterval);
  updateTimerDisplay();

  _timerInterval = setInterval(function() {
    _timeLeft--;
    updateTimerDisplay();
    if (_timeLeft <= 0) {
      clearInterval(_timerInterval);
      submitExam();  // Auto-submit when time expires
    }
  }, 1000);
}

/**
 * Updates the timer element's text and applies a warning style
 * when under 60 seconds remain.
 */
function updateTimerDisplay() {
  var minutes = String(Math.floor(_timeLeft / 60)).padStart(2, '0');
  var seconds = String(_timeLeft % 60).padStart(2, '0');
  var timerEl = document.getElementById('exam-timer');
  timerEl.textContent = minutes + ':' + seconds;
  timerEl.className   = _timeLeft <= 60 ? 'timer warning' : 'timer';
}


// ============================================================
// QUESTION RENDERING
// ============================================================

/**
 * Renders the current question and its options inside the question container.
 */
function renderQuestion() {
  if (!_exam) return;

  var question    = _exam.questions[_currentQ];
  var selected    = _answers[question.id];  // May be undefined
  var optionKeys  = ['A', 'B', 'C', 'D'];

  var optionsHTML = question.options.map(function(optText, i) {
    var isSelected  = selected === i;
    var selectedCls = isSelected ? ' selected' : '';
    return '<button class="option-btn' + selectedCls + '" onclick="selectAnswer(' + i + ')">' +
      '<span class="opt-key">' + optionKeys[i] + '</span>' +
      optText +
    '</button>';
  }).join('');

  document.getElementById('question-container').innerHTML =
    '<div class="q-label">QUESTION ' + (_currentQ + 1) + ' OF ' + _exam.questions.length + '</div>' +
    '<div class="q-text">' + question.text + '</div>' +
    '<div class="options-list">' + optionsHTML + '</div>';

  // Update prev/next button states
  document.getElementById('prev-btn').disabled = _currentQ === 0;
  document.getElementById('next-btn').textContent =
    _currentQ === _exam.questions.length - 1 ? 'Review →' : 'Next →';
}


// ============================================================
// ANSWER SELECTION & NAVIGATION
// ============================================================

/**
 * Records the student's answer for the current question,
 * then re-renders the question and side-panel dots.
 * @param {number} optionIndex - The index of the chosen option (0–3).
 */
function selectAnswer(optionIndex) {
  var question = _exam.questions[_currentQ];
  _answers[question.id] = optionIndex;
  renderQuestion();
  renderDots();
  updateProgress();
}

/** Moves to the previous question */
function prevQ() {
  if (_currentQ > 0) {
    _currentQ--;
    renderQuestion();
    renderDots();
  }
}

/** Moves to the next question */
function nextQ() {
  if (_currentQ < _exam.questions.length - 1) {
    _currentQ++;
    renderQuestion();
    renderDots();
  }
}

/**
 * Jumps directly to a specific question (used by the dot navigator).
 * @param {number} index - The zero-based question index to jump to.
 */
function goToQ(index) {
  _currentQ = index;
  renderQuestion();
  renderDots();
}

/**
 * Renders the dot navigator showing answered / current / unanswered states.
 */
function renderDots() {
  document.getElementById('q-dots').innerHTML = _exam.questions.map(function(q, i) {
    var isCurrentQ  = i === _currentQ;
    var isAnswered  = _answers[q.id] !== undefined;

    var cls = '';
    if (isCurrentQ)       cls = ' current';
    else if (isAnswered)  cls = ' answered';

    return '<div class="q-dot' + cls + '" onclick="goToQ(' + i + ')">' + (i + 1) + '</div>';
  }).join('');
}

/**
 * Updates the progress bar based on how many questions have been answered.
 */
function updateProgress() {
  var answered = Object.keys(_answers).length;
  var percent  = (answered / _exam.questions.length) * 100;
  document.getElementById('exam-progress').style.width = percent + '%';
}


// ============================================================
// SUBMIT FLOW
// ============================================================

/**
 * Shows the submit confirmation modal.
 * Warns the student if any questions are unanswered.
 */
function confirmSubmit() {
  var answered   = Object.keys(_answers).length;
  var total      = _exam.questions.length;
  var unanswered = total - answered;

  var message = unanswered > 0
    ? 'You have ' + unanswered + ' unanswered question(s). Are you sure you want to submit?'
    : 'All ' + total + ' questions answered. Ready to submit?';

  document.getElementById('submit-modal-msg').textContent = message;
  document.getElementById('submit-modal').classList.add('open');
}

/** Closes the submit confirmation modal */
function closeModal() {
  document.getElementById('submit-modal').classList.remove('open');
}

/**
 * Scores the exam, saves the result, and shows the result page.
 * Called either from the modal confirm button or on timer expiry.
 */
function submitExam() {
  closeModal();
  clearInterval(_timerInterval);

  var currentUser = getCurrentUser();
  var score = 0;

  // Build detailed answer breakdown
  var detail = _exam.questions.map(function(q) {
    var selected  = _answers[q.id] !== undefined ? _answers[q.id] : -1;
    var isCorrect = selected === q.correct;
    if (isCorrect) score++;

    return {
      qid:       q.id,
      text:      q.text,
      options:   q.options,
      correct:   q.correct,
      selected:  selected,
      isCorrect: isCorrect
    };
  });

  var result = {
    id:          'r' + Date.now(),
    examId:      _exam.id,
    studentId:   currentUser.id,
    score:       score,
    total:       _exam.questions.length,
    percentage:  Math.round((score / _exam.questions.length) * 100),
    detail:      detail,
    submittedAt: new Date().toISOString()
  };

  // Persist result
  var allResults = getResults();
  allResults.push(result);
  saveResults(allResults);

  showResultPage(result, _exam.title);
}


// ============================================================
// RESULT DISPLAY
// ============================================================

/**
 * Renders the full result page with score circle, stats, and per-question review.
 * @param {Object} result - The result object.
 * @param {string} title  - The exam title.
 */
function showResultPage(result, title) {
  var pct   = result.percentage;
  var grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 40 ? 'D' : 'F';
  var color = pct >= 60 ? 'var(--success)' : pct >= 40 ? 'var(--warning)' : 'var(--danger)';
  var msg   = pct >= 60 ? '🎉 Congratulations, you passed!' : '📚 Keep studying, you can do it!';

  // SVG circle progress gauge
  var radius      = 70;
  var circumference = 2 * Math.PI * radius;
  var dashLength  = circumference * (pct / 100);

  // Build per-question review blocks
  var answerReview = result.detail.map(function(d, i) {
    var optionKeys = ['A', 'B', 'C', 'D'];

    // Show only relevant rows: the correct answer and the student's wrong answer (if any)
    var answerRows = d.options.map(function(optText, oi) {
      var isCorrect  = oi === d.correct;
      var isSelected = oi === d.selected;

      // Skip rows that are neither correct nor selected
      if (!isCorrect && !isSelected) return '';

      var cls  = 'neutral';
      var icon = '○';
      if (isCorrect)               { cls = 'correct'; icon = '✓'; }
      if (isSelected && !isCorrect) { cls = 'wrong';   icon = '✗'; }

      var label = optionKeys[oi] + '. ' + optText;
      if (isCorrect)               label += ' (Correct Answer)';
      if (isSelected && !isCorrect) label += ' (Your Answer)';

      return '<div class="ans-row ' + cls + '">' + icon + ' ' + label + '</div>';
    }).join('');

    // If question was skipped
    if (d.selected === -1) {
      answerRows = '<div class="ans-row neutral">— Not answered · Correct: ' +
        optionKeys[d.correct] + '. ' + d.options[d.correct] + '</div>';
    }

    return '<div class="answer-block">' +
      '<div class="q"><strong>Q' + (i + 1) + '.</strong> ' + d.text + '</div>' +
      answerRows +
    '</div>';
  }).join('');

  document.getElementById('result-content').innerHTML =
    // Title & message
    '<div style="text-align:center;margin-bottom:2rem">' +
      '<div style="font-family:var(--font-display);font-size:1.8rem;font-weight:800;margin-bottom:0.3rem">' + title + '</div>' +
      '<p style="color:var(--muted)">' + msg + '</p>' +
    '</div>' +

    // Score circle
    '<div style="display:flex;justify-content:center;margin-bottom:2rem">' +
      '<div class="score-circle" style="background:radial-gradient(circle,rgba(0,0,0,0.3),transparent)">' +
        '<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">' +
          '<circle cx="80" cy="80" r="' + radius + '" fill="none" stroke="var(--border)" stroke-width="8"/>' +
          '<circle cx="80" cy="80" r="' + radius + '" fill="none" stroke="' + color + '" stroke-width="8" ' +
            'stroke-dasharray="' + dashLength + ' ' + circumference + '" stroke-linecap="round"/>' +
        '</svg>' +
        '<div class="score-val" style="color:' + color + '">' + pct + '%</div>' +
        '<div class="score-lbl">Grade: ' + grade + '</div>' +
      '</div>' +
    '</div>' +

    // Stats cards
    '<div class="stats-grid" style="max-width:500px;margin:0 auto 2rem">' +
      '<div class="stat-card"><div class="stat-val" style="color:var(--success)">' + result.score + '</div><div class="stat-lbl">Correct</div></div>' +
      '<div class="stat-card"><div class="stat-val" style="color:var(--danger)">'  + (result.total - result.score) + '</div><div class="stat-lbl">Wrong</div></div>' +
      '<div class="stat-card"><div class="stat-val">' + result.total + '</div><div class="stat-lbl">Total</div></div>' +
    '</div>' +

    // Answer review
    '<h2 style="font-family:var(--font-display);margin-bottom:1rem">Answer Review</h2>' +
    '<div class="result-answers">' + answerReview + '</div>' +

    // Back button
    '<div style="text-align:center;margin-top:2rem">' +
      '<button class="btn btn-primary" style="width:auto;padding:0.75rem 2rem" ' +
        'onclick="showPage(\'student-dashboard\');sTab(\'results\')">← Back to Dashboard</button>' +
    '</div>';

  showPage('result-page');
}
