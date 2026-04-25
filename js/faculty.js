// ============================================================
// faculty.js — Faculty Dashboard Logic
// ============================================================

// Tracks questions being built for a new exam
var _newQuestions = [];


// ============================================================
// DASHBOARD ENTRY POINT
// ============================================================

/**
 * Sets up the faculty dashboard UI and shows the overview tab.
 * @param {Object} user - The logged-in faculty user object.
 */
function openFacultyDashboard(user) {
  document.getElementById('f-name').textContent = user.name;
  document.getElementById('f-avatar').textContent = user.name[0].toUpperCase();
  showPage('faculty-dashboard');
  fTab('overview');
}


// ============================================================
// TAB SWITCHING
// ============================================================

/**
 * Switches the active tab in the faculty dashboard.
 * @param {string} tab - One of: 'overview', 'create', 'exams', 'results'.
 */
function fTab(tab) {
  var tabOrder = ['overview', 'create', 'exams', 'results'];

  // Update sidebar active state
  var navItems = document.querySelectorAll('#faculty-dashboard .nav-item');
  navItems.forEach(function(btn, index) {
    btn.classList.toggle('active', tabOrder[index] === tab);
  });

  var main = document.getElementById('faculty-main');
  var user = getCurrentUser();
  var allExams   = getExams().filter(function(e) { return e.createdBy === user.id; });
  var allResults = getResults().filter(function(r) {
    return allExams.find(function(e) { return e.id === r.examId; });
  });

  // Render the appropriate tab content
  if (tab === 'overview')  renderOverviewTab(main, allExams, allResults);
  if (tab === 'create')    renderCreateTab(main);
  if (tab === 'exams')     renderExamsTab(main, allExams);
  if (tab === 'results')   renderResultsTab(main, allExams, allResults);
}


// ============================================================
// TAB RENDERERS
// ============================================================

/** Renders the overview statistics and recent submissions table */
function renderOverviewTab(container, exams, results) {
  var allStudents = getUsers().filter(function(u) { return u.role === 'student'; });

  var avgScore = 0;
  if (results.length > 0) {
    var total = results.reduce(function(sum, r) { return sum + r.percentage; }, 0);
    avgScore = Math.round(total / results.length);
  }

  var recentRows = '';
  if (results.length > 0) {
    // Show the 10 most recent submissions, newest first
    var recent = results.slice(-10).reverse();
    recentRows = recent.map(function(r) {
      var exam    = exams.find(function(e) { return e.id === r.examId; });
      var student = getUsers().find(function(u) { return u.id === r.studentId; });
      var badgeClass = r.percentage >= 60 ? 'badge-green' : 'badge-red';
      return '<tr>' +
        '<td>' + (student ? student.name : 'Unknown') + '</td>' +
        '<td>' + (exam ? exam.title : 'Unknown Exam') + '</td>' +
        '<td><span class="badge ' + badgeClass + '">' + r.score + '/' + r.total + ' (' + r.percentage + '%)</span></td>' +
        '<td style="color:var(--muted);font-size:0.8rem">' + new Date(r.submittedAt).toLocaleDateString() + '</td>' +
        '</tr>';
    }).join('');
  }

  var tableHTML = results.length === 0
    ? '<div class="empty"><div class="icon">📭</div><h3>No submissions yet</h3><p>Students have not taken any exams yet.</p></div>'
    : '<div class="table-wrap"><table>' +
        '<thead><tr><th>Student</th><th>Exam</th><th>Score</th><th>Date</th></tr></thead>' +
        '<tbody>' + recentRows + '</tbody>' +
      '</table></div>';

  container.innerHTML =
    '<div class="page-header"><h1>Overview</h1></div>' +
    '<div class="stats-grid">' +
      '<div class="stat-card"><div class="stat-val">' + exams.length + '</div><div class="stat-lbl">Exams Created</div></div>' +
      '<div class="stat-card"><div class="stat-val">' + results.length + '</div><div class="stat-lbl">Submissions</div></div>' +
      '<div class="stat-card"><div class="stat-val">' + allStudents.length + '</div><div class="stat-lbl">Total Students</div></div>' +
      '<div class="stat-card"><div class="stat-val">' + avgScore + '%</div><div class="stat-lbl">Average Score</div></div>' +
    '</div>' +
    '<div class="page-header" style="margin-top:1rem"><h1 style="font-size:1.2rem">Recent Submissions</h1></div>' +
    tableHTML;
}


/** Renders the Create Exam form */
function renderCreateTab(container) {
  container.innerHTML =
    '<div class="page-header"><h1>Create New Exam</h1></div>' +
    '<div class="create-form">' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem">' +
        '<div class="form-group"><label>Exam Title</label><input type="text" id="ex-title" placeholder="e.g. Mid-Term Exam"></div>' +
        '<div class="form-group"><label>Subject</label><input type="text" id="ex-subject" placeholder="e.g. Mathematics"></div>' +
        '<div class="form-group"><label>Duration (minutes)</label><input type="number" id="ex-duration" placeholder="30" min="5" max="180"></div>' +
      '</div>' +
      '<hr class="divider">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem">' +
        '<h3 style="font-family:var(--font-display)">Questions</h3>' +
        '<button class="btn btn-secondary" onclick="addQuestion()">+ Add Question</button>' +
      '</div>' +
      '<div id="questions-container"></div>' +
      '<div id="create-alert"></div>' +
      '<button class="btn btn-primary" style="margin-top:1rem" onclick="saveExam()">💾 Save Exam</button>' +
    '</div>';

  // Reset questions array and add the first blank question
  _newQuestions = [];
  addQuestion();
}


/** Renders the list of exams created by this faculty member */
function renderExamsTab(container, exams) {
  var content;

  if (exams.length === 0) {
    content = '<div class="empty"><div class="icon">📋</div><h3>No exams yet</h3><p>Use "Create Exam" in the sidebar to add one.</p></div>';
  } else {
    content = '<div class="exam-grid">' +
      exams.map(function(exam) {
        return '<div class="exam-card">' +
          '<h3>' + exam.title + '</h3>' +
          '<div class="meta">' +
            '<span>📚 ' + exam.subject + '</span>' +
            '<span>⏱ ' + exam.duration + ' min</span>' +
            '<span>❓ ' + exam.questions.length + ' Qs</span>' +
          '</div>' +
          '<div style="display:flex;gap:0.5rem;align-items:center;justify-content:space-between">' +
            '<span class="badge badge-blue">Active</span>' +
            '<button class="btn btn-danger" style="padding:0.4rem 0.75rem;font-size:0.8rem" onclick="deleteExam(\'' + exam.id + '\')">Delete</button>' +
          '</div>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  container.innerHTML = '<div class="page-header"><h1>My Exams</h1></div>' + content;
}


/** Renders a full table of all student results for this faculty's exams */
function renderResultsTab(container, exams, results) {
  var content;

  if (results.length === 0) {
    content = '<div class="empty"><div class="icon">📈</div><h3>No results yet</h3><p>Results will appear after students submit exams.</p></div>';
  } else {
    var rows = results.map(function(r) {
      var exam    = exams.find(function(e) { return e.id === r.examId; });
      var student = getUsers().find(function(u) { return u.id === r.studentId; });
      var badgeClass = r.percentage >= 60 ? 'badge-green' : r.percentage >= 40 ? 'badge-yellow' : 'badge-red';
      return '<tr>' +
        '<td>' + (student ? student.name : 'Unknown') + '</td>' +
        '<td style="font-family:var(--font-mono);color:var(--muted);font-size:0.8rem">' + (student ? student.studentId || '-' : '-') + '</td>' +
        '<td>' + (exam ? exam.title : 'Unknown Exam') + '</td>' +
        '<td><span class="badge ' + badgeClass + '">' + r.percentage + '%</span></td>' +
        '<td style="color:var(--muted)">' + r.score + '/' + r.total + '</td>' +
        '<td style="color:var(--muted);font-size:0.8rem">' + new Date(r.submittedAt).toLocaleString() + '</td>' +
      '</tr>';
    }).join('');

    content = '<div class="table-wrap"><table>' +
      '<thead><tr><th>Student</th><th>ID</th><th>Exam</th><th>Score</th><th>Correct</th><th>Submitted</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table></div>';
  }

  container.innerHTML = '<div class="page-header"><h1>Student Results</h1></div>' + content;
}


// ============================================================
// QUESTION BUILDER
// ============================================================

/**
 * Adds a blank question to the question list and re-renders.
 */
function addQuestion() {
  _newQuestions.push({ text: '', options: ['', '', '', ''], correct: 0 });
  renderQuestions();
}

/**
 * Re-renders all question blocks in the create-exam form.
 */
function renderQuestions() {
  var container = document.getElementById('questions-container');
  if (!container) return;

  container.innerHTML = _newQuestions.map(function(q, i) {
    var optionKeys = ['A', 'B', 'C', 'D'];

    var optionHTML = optionKeys.map(function(label, oi) {
      var isChecked = q.correct === oi ? 'checked' : '';
      var optVal   = q.options[oi] || '';
      return '<div class="option-row">' +
        '<input type="radio" name="correct_' + i + '" ' + isChecked + ' onchange="setCorrectAnswer(' + i + ',' + oi + ')" title="Mark as correct answer">' +
        '<label>' + label + '.</label>' +
        '<input type="text" placeholder="Option ' + label + '" value="' + optVal + '" oninput="updateOption(' + i + ',' + oi + ',this.value)">' +
      '</div>';
    }).join('');

    return '<div class="question-block">' +
      '<div class="q-num">QUESTION ' + (i + 1) + '</div>' +
      '<div class="form-group">' +
        '<input type="text" placeholder="Type your question here..." value="' + q.text + '" oninput="updateQuestionText(' + i + ',this.value)" style="font-weight:500">' +
      '</div>' +
      '<div class="options-grid">' + optionHTML + '</div>' +
      '<div style="text-align:right;margin-top:0.5rem">' +
        '<button class="btn btn-ghost" style="font-size:0.8rem;color:var(--danger)" onclick="removeQuestion(' + i + ')">✕ Remove</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

/** Updates question text in the data array */
function updateQuestionText(index, value) {
  _newQuestions[index].text = value;
}

/** Updates an option's text in the data array */
function updateOption(qIndex, optIndex, value) {
  _newQuestions[qIndex].options[optIndex] = value;
}

/** Sets which option is the correct answer */
function setCorrectAnswer(qIndex, optIndex) {
  _newQuestions[qIndex].correct = optIndex;
}

/**
 * Removes a question from the list.
 * Always keeps at least one question in the form.
 */
function removeQuestion(index) {
  _newQuestions.splice(index, 1);
  if (_newQuestions.length === 0) {
    addQuestion();
  } else {
    renderQuestions();
  }
}


// ============================================================
// SAVE / DELETE EXAM
// ============================================================

/**
 * Validates the form and saves the new exam to storage.
 */
function saveExam() {
  var title    = document.getElementById('ex-title').value.trim();
  var subject  = document.getElementById('ex-subject').value.trim();
  var duration = parseInt(document.getElementById('ex-duration').value) || 0;

  // Validate exam info
  if (!title || !subject || !duration) {
    showAlert('create-alert', 'Please fill in the exam title, subject and duration.', 'error');
    return;
  }

  // Validate each question
  for (var i = 0; i < _newQuestions.length; i++) {
    var q = _newQuestions[i];
    if (!q.text.trim()) {
      showAlert('create-alert', 'Question ' + (i + 1) + ' has no text. Please enter the question.', 'error');
      return;
    }
    var emptyOption = q.options.some(function(o) { return !o.trim(); });
    if (emptyOption) {
      showAlert('create-alert', 'Question ' + (i + 1) + ' has an empty option. All four options are required.', 'error');
      return;
    }
  }

  var currentUser = getCurrentUser();

  var newExam = {
    id:         'ex' + Date.now(),
    title:      title,
    subject:    subject,
    duration:   duration,
    createdBy:  currentUser.id,
    createdAt:  new Date().toISOString(),
    questions:  _newQuestions.map(function(q, i) {
      return {
        id:      'q' + i,
        text:    q.text,
        options: q.options.slice(),  // copy the array
        correct: q.correct
      };
    })
  };

  var exams = getExams();
  exams.push(newExam);
  saveExams(exams);

  showAlert('create-alert', '✅ Exam saved successfully!', 'success');

  // Navigate to exam list after a short delay
  setTimeout(function() { fTab('exams'); }, 1200);
}

/**
 * Deletes an exam after confirming with the user.
 * @param {string} examId - The id of the exam to delete.
 */
function deleteExam(examId) {
  if (!confirm('Are you sure you want to delete this exam? This cannot be undone.')) return;

  var updated = getExams().filter(function(e) { return e.id !== examId; });
  saveExams(updated);
  fTab('exams');
}
