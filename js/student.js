// ============================================================
// student.js — Student Dashboard Logic
// ============================================================


// ============================================================
// DASHBOARD ENTRY POINT
// ============================================================

/**
 * Initialises the student dashboard and shows the exams tab.
 * @param {Object} user - The logged-in student user object.
 */
function openStudentDashboard(user) {
  document.getElementById('s-name').textContent = user.name;
  document.getElementById('s-avatar').textContent = user.name[0].toUpperCase();
  showPage('student-dashboard');
  sTab('exams');
}


// ============================================================
// TAB SWITCHING
// ============================================================

/**
 * Switches the active tab in the student dashboard.
 * @param {string} tab - Either 'exams' or 'results'.
 */
function sTab(tab) {
  var tabOrder = ['exams', 'results'];

  // Update sidebar active state
  var navItems = document.querySelectorAll('#student-dashboard .nav-item');
  navItems.forEach(function(btn, index) {
    btn.classList.toggle('active', tabOrder[index] === tab);
  });

  var main       = document.getElementById('student-main');
  var currentUser = getCurrentUser();
  var allExams   = getExams();
  var myResults  = getResults().filter(function(r) { return r.studentId === currentUser.id; });
  var attemptedIds = myResults.map(function(r) { return r.examId; });

  if (tab === 'exams')   renderAvailableExams(main, allExams, myResults, attemptedIds);
  if (tab === 'results') renderStudentResults(main, myResults, allExams);
}


// ============================================================
// TAB RENDERERS
// ============================================================

/**
 * Renders the list of available exams.
 * Already-attempted exams show the score; others show a Start button.
 */
function renderAvailableExams(container, allExams, myResults, attemptedIds) {
  var content;

  if (allExams.length === 0) {
    content = '<div class="empty">' +
      '<div class="icon">🔎</div>' +
      '<h3>No exams available</h3>' +
      '<p>Check back later when your faculty publishes an exam.</p>' +
    '</div>';
  } else {
    var cards = allExams.map(function(exam) {
      var attempted = attemptedIds.includes(exam.id);
      var result    = myResults.find(function(r) { return r.examId === exam.id; });

      var actionHTML;
      if (attempted) {
        actionHTML =
          '<div style="display:flex;align-items:center;gap:0.75rem">' +
            '<span class="badge badge-green">✓ Completed</span>' +
            '<span style="color:var(--muted);font-size:0.85rem">' + result.percentage + '%</span>' +
            '<button class="btn btn-secondary" style="padding:0.4rem 0.75rem;font-size:0.8rem;margin-left:auto" onclick="viewResult(\'' + exam.id + '\')">View Result</button>' +
          '</div>';
      } else {
        actionHTML = '<button class="btn btn-primary" onclick="startExam(\'' + exam.id + '\')">Start Exam →</button>';
      }

      return '<div class="exam-card">' +
        '<h3>' + exam.title + '</h3>' +
        '<div class="meta">' +
          '<span>📚 ' + exam.subject + '</span>' +
          '<span>⏱ ' + exam.duration + ' min</span>' +
          '<span>❓ ' + exam.questions.length + ' questions</span>' +
        '</div>' +
        actionHTML +
      '</div>';
    }).join('');

    content = '<div class="exam-grid">' + cards + '</div>';
  }

  container.innerHTML = '<div class="page-header"><h1>Available Exams</h1></div>' + content;
}


/**
 * Renders the student's result history.
 */
function renderStudentResults(container, myResults, allExams) {
  var content;

  if (myResults.length === 0) {
    content = '<div class="empty">' +
      '<div class="icon">🏆</div>' +
      '<h3>No results yet</h3>' +
      '<p>Complete an exam to see your results here.</p>' +
    '</div>';
  } else {
    var cards = myResults.map(function(r) {
      var exam       = allExams.find(function(e) { return e.id === r.examId; });
      var scoreColor = r.percentage >= 60 ? 'var(--success)' : r.percentage >= 40 ? 'var(--warning)' : 'var(--danger)';
      var badgeClass = r.percentage >= 60 ? 'badge-green' : r.percentage >= 40 ? 'badge-yellow' : 'badge-red';
      var passFail   = r.percentage >= 60 ? 'Pass' : 'Fail';

      return '<div class="exam-card" onclick="viewResult(\'' + r.examId + '\')" style="cursor:pointer">' +
        '<h3>' + (exam ? exam.title : 'Unknown Exam') + '</h3>' +
        '<div class="meta"><span>📅 ' + new Date(r.submittedAt).toLocaleDateString() + '</span></div>' +
        '<div style="display:flex;align-items:center;gap:1rem">' +
          '<div style="font-family:var(--font-display);font-size:2rem;font-weight:800;color:' + scoreColor + '">' + r.percentage + '%</div>' +
          '<div>' +
            '<div style="font-size:0.9rem">' + r.score + '/' + r.total + ' Correct</div>' +
            '<span class="badge ' + badgeClass + '">' + passFail + '</span>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    content = '<div class="exam-grid">' + cards + '</div>';
  }

  container.innerHTML = '<div class="page-header"><h1>My Results</h1></div>' + content;
}


// ============================================================
// VIEW RESULT (from history)
// ============================================================

/**
 * Finds a previously submitted result and shows the result page.
 * Called when a student clicks "View Result" on the dashboard.
 * @param {string} examId - The id of the exam whose result to show.
 */
function viewResult(examId) {
  var currentUser = getCurrentUser();
  var result = getResults().find(function(r) {
    return r.examId === examId && r.studentId === currentUser.id;
  });
  var exam = getExams().find(function(e) { return e.id === examId; });

  if (!result) return;

  showResultPage(result, exam ? exam.title : 'Exam');
}
