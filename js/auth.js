// ============================================================
// auth.js — Navigation & Authentication
// ============================================================


// ---- Page Navigation ----

/**
 * Shows the page with the given ID and hides all others.
 * @param {string} pageId - The id of the page div to show.
 */
function showPage(pageId) {
  var pages = document.querySelectorAll('.page');
  pages.forEach(function(page) {
    page.classList.remove('active');
  });
  document.getElementById(pageId).classList.add('active');
}


// ---- Alert Helper ----

/**
 * Displays a message inside an alert element.
 * @param {string} elementId - The id of the alert container.
 * @param {string} message   - The text to display.
 * @param {string} type      - 'error' or 'success'.
 */
function showAlert(elementId, message, type) {
  var el = document.getElementById(elementId);
  if (!el) return;
  el.className = 'alert ' + type;
  el.textContent = message;
}


// ============================================================
// FACULTY AUTH
// ============================================================

/**
 * Handles faculty login form submission.
 * Checks credentials and opens the faculty dashboard.
 */
function facultyLogin() {
  var email = document.getElementById('fl-email').value.trim();
  var pass  = document.getElementById('fl-pass').value;
  var users = getUsers();

  // Find user matching email, password, and role
  var user = users.find(function(u) {
    return u.email === email && u.password === pass && u.role === 'faculty';
  });

  if (!user) {
    showAlert('faculty-login-alert', 'Invalid email or password.', 'error');
    return;
  }

  setCurrentUser(user);
  openFacultyDashboard(user);
}

/**
 * Handles faculty registration form submission.
 * Creates a new faculty account and logs them in.
 */
function facultyRegister() {
  var name  = document.getElementById('fr-name').value.trim();
  var email = document.getElementById('fr-email').value.trim();
  var dept  = document.getElementById('fr-dept').value.trim();
  var pass  = document.getElementById('fr-pass').value;

  // Basic validation
  if (!name || !email || !pass) {
    showAlert('faculty-reg-alert', 'Please fill in all fields.', 'error');
    return;
  }

  var users = getUsers();

  // Check for duplicate email
  var exists = users.find(function(u) { return u.email === email; });
  if (exists) {
    showAlert('faculty-reg-alert', 'An account with this email already exists.', 'error');
    return;
  }

  // Create new user record
  var newUser = {
    id:       'u' + Date.now(),
    name:     name,
    email:    email,
    password: pass,
    role:     'faculty',
    dept:     dept
  };

  users.push(newUser);
  saveUsers(users);
  setCurrentUser(newUser);
  openFacultyDashboard(newUser);
}


// ============================================================
// STUDENT AUTH
// ============================================================

/**
 * Handles student login form submission.
 */
function studentLogin() {
  var email = document.getElementById('sl-email').value.trim();
  var pass  = document.getElementById('sl-pass').value;
  var users = getUsers();

  var user = users.find(function(u) {
    return u.email === email && u.password === pass && u.role === 'student';
  });

  if (!user) {
    showAlert('student-login-alert', 'Invalid email or password.', 'error');
    return;
  }

  setCurrentUser(user);
  openStudentDashboard(user);
}

/**
 * Handles student registration form submission.
 * Creates a new student account and logs them in.
 */
function studentRegister() {
  var name  = document.getElementById('sr-name').value.trim();
  var sid   = document.getElementById('sr-id').value.trim();
  var email = document.getElementById('sr-email').value.trim();
  var pass  = document.getElementById('sr-pass').value;

  if (!name || !email || !pass || !sid) {
    showAlert('student-reg-alert', 'Please fill in all fields.', 'error');
    return;
  }

  var users = getUsers();

  var exists = users.find(function(u) { return u.email === email; });
  if (exists) {
    showAlert('student-reg-alert', 'An account with this email already exists.', 'error');
    return;
  }

  var newUser = {
    id:        'u' + Date.now(),
    name:      name,
    email:     email,
    password:  pass,
    role:      'student',
    studentId: sid
  };

  users.push(newUser);
  saveUsers(users);
  setCurrentUser(newUser);
  openStudentDashboard(newUser);
}


// ---- Logout ----

/**
 * Clears the current session and returns to the landing page.
 */
function logout() {
  DB.set('ep_current', null);
  showPage('landing');
}
