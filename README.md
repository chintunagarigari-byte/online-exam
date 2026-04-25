# ExamPortal — Online Examination System

A fully client-side online examination system built with plain HTML, CSS, and JavaScript.
No frameworks, no build tools, no server required — just open `index.html` in a browser.

---

## Project Structure

```
online-exam-system/
│
├── index.html          ← Main HTML (all pages are in this one file)
│
├── css/
│   └── style.css       ← All styles, variables, layout, components
│
└── js/
    ├── db.js           ← Data layer: localStorage helpers + seed data
    ├── auth.js         ← Navigation, login, and registration logic
    ├── faculty.js      ← Faculty dashboard, exam builder
    ├── student.js      ← Student dashboard, result history
    └── exam.js         ← Exam engine, timer, scoring, result display
```

---

## How to Run

1. Open the `online-exam-system/` folder in **VS Code**.
2. Install the **Live Server** extension (if not already installed).
3. Right-click `index.html` → **"Open with Live Server"**.
4. The app opens in your browser at `http://127.0.0.1:5500`.

Alternatively, just double-click `index.html` to open it directly in any browser.

---

## Demo Credentials

The system auto-creates demo accounts on first load:

| Role    | Email           | Password    |
|---------|-----------------|-------------|
| Faculty | sarah@uni.edu   | faculty123  |
| Student | ravi@uni.edu    | student123  |

A sample exam ("Data Structures Mid-Term") is also pre-loaded.

---

## Features

### Faculty
- Register / Login
- Create exams with custom questions, options, and correct answers
- Set exam duration (auto-submits when time expires)
- View all created exams
- View all student submissions in a table
- Overview dashboard with stats (exams, submissions, average score)

### Student
- Register / Login
- View and take available exams
- Live countdown timer with warning when under 60 seconds
- Question navigator dots (shows answered / current status)
- Instant auto-grading on submission
- Detailed answer review (correct vs. wrong answers highlighted)
- Result history

---

## Technologies Used

- **HTML5** — page structure
- **CSS3** — custom properties, grid, flexbox, animations
- **Vanilla JavaScript (ES5+)** — all logic, no libraries
- **localStorage** — client-side data persistence

---

## Data Storage

All data is stored in the browser's `localStorage` under these keys:

| Key          | Contents                          |
|--------------|-----------------------------------|
| `ep_users`   | Array of user accounts            |
| `ep_exams`   | Array of exam objects             |
| `ep_results` | Array of student result objects   |
| `ep_current` | Currently logged-in user session  |

To reset all data, open the browser console and run:
```javascript
localStorage.clear();
location.reload();
```
