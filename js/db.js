// ============================================================
// db.js — Data Storage Layer (localStorage-backed)
//
// All data is stored as JSON in localStorage.
// Keys used:
//   ep_users    → array of user objects
//   ep_exams    → array of exam objects
//   ep_results  → array of result objects
//   ep_current  → the currently logged-in user
// ============================================================

// Simple key-value helpers
const DB = {
  get: function(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (e) {
      return null;
    }
  },
  set: function(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

// ---- User helpers ----
function getUsers()      { return DB.get('ep_users')   || []; }
function saveUsers(u)    { DB.set('ep_users', u); }

// ---- Exam helpers ----
function getExams()      { return DB.get('ep_exams')   || []; }
function saveExams(e)    { DB.set('ep_exams', e); }

// ---- Result helpers ----
function getResults()    { return DB.get('ep_results') || []; }
function saveResults(r)  { DB.set('ep_results', r); }

// ---- Session helpers ----
function getCurrentUser()   { return DB.get('ep_current'); }
function setCurrentUser(u)  { DB.set('ep_current', u); }


// ============================================================
// SEED DEMO DATA
// Runs once on first load. Creates a sample faculty account,
// a sample student account, and one pre-built exam so the
// professor can see the system working immediately.
// ============================================================
(function seedDemoData() {
  // Don't overwrite existing data
  if (getUsers().length > 0) return;

  var demoUsers = [
    {
      id: 'u1',
      name: 'Dr. Sarah Ahmed',
      email: 'sarah@uni.edu',
      password: 'faculty123',
      role: 'faculty',
      dept: 'Computer Science'
    },
    {
      id: 'u2',
      name: 'Ravi Kumar',
      email: 'ravi@uni.edu',
      password: 'student123',
      role: 'student',
      studentId: 'STU-001'
    }
  ];
  saveUsers(demoUsers);

  var demoExams = [
    {
      id: 'ex1',
      title: 'Data Structures Mid-Term',
      subject: 'Computer Science',
      duration: 20,
      createdBy: 'u1',
      createdAt: new Date().toISOString(),
      questions: [
        {
          id: 'q1',
          text: 'What is the time complexity of Binary Search?',
          options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
          correct: 1
        },
        {
          id: 'q2',
          text: 'Which data structure follows the LIFO principle?',
          options: ['Queue', 'Stack', 'Tree', 'Graph'],
          correct: 1
        },
        {
          id: 'q3',
          text: 'What does CPU stand for?',
          options: [
            'Central Processing Unit',
            'Core Processing Unit',
            'Central Program Utility',
            'Computer Processing Unit'
          ],
          correct: 0
        },
        {
          id: 'q4',
          text: 'Which sorting algorithm has the best average-case performance?',
          options: ['Bubble Sort', 'Selection Sort', 'Merge Sort', 'Insertion Sort'],
          correct: 2
        },
        {
          id: 'q5',
          text: 'In a binary tree, what is the topmost node called?',
          options: ['Last node', 'First inserted node', 'Root node', 'Leaf node'],
          correct: 2
        }
      ]
    }
  ];
  saveExams(demoExams);
})();
