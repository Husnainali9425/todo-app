# Todo — LocalStorage

A sleek, accessible, and responsive Todo app built with **HTML**, **CSS**, and **vanilla JavaScript**.
Stores tasks in the browser `localStorage`, supports add/edit/delete, drag & drop ordering, filters (All / Active / Completed), keyboard shortcuts, and is ready to deploy as a static site (e.g. Vercel / GitHub Pages).

---

## Table of contents

* [Features](#features)
* [File structure](#file-structure)
* [Installation & run (local)](#installation--run-local)
* [How to use](#how-to-use)
* [Accessibility & keyboard shortcuts](#accessibility--keyboard-shortcuts)
* [Contributing](#contributing)
* [License](#license)

---

## Features

* Add, edit, delete tasks
* Mark tasks complete / incomplete
* Filters: All / Active / Completed
* Drag & drop to reorder tasks (order persisted)
* Persists data in `localStorage` (`todo.tasks.v1`)
* Inline editable task text
* Responsive, accessible UI with focus states and ARIA attributes
* Keyboard shortcuts and confirmations for destructive actions

---

## File structure

```
todo-app/
├─ index.html
├─ styles.css
├─ app.js
└─ README.md
```

---

## Installation & run (local)

1. Clone or download the repository:

```bash
git clone https://github.com/<your-username>/todo-app.git
cd todo-app
```

2. Open directly in your browser:

* Double-click `index.html` or open it with `file://` URL — works for most features.

3. Recommended: run a small static server (avoids some browser restrictions and simulates production):

* Using Python 3:

```bash
python3 -m http.server 5500
# open http://localhost:5500
```

* Or using Node (serve):

```bash
npm install -g serve
serve .
# open printed URL
```

---

## How to use

* **Add a task**: type in the input and press **Enter** or click **Add**.
* **Edit a task**: click the ✎ icon (or focus a task and press `E`). Edit inline, press **Enter** to save, or **Esc** to cancel.
* **Mark complete**: click the checkbox or focus the task and press **Enter** / **Space**.
* **Delete**: click the 🗑 icon or focus a task and press **Delete** (you’ll get a confirmation).
* **Reorder**: drag an item and drop it to change order — saved automatically.
* **Filters**: click **All**, **Active**, or **Completed** to filter visible tasks.
* **Clear completed**: removes all completed tasks (confirmation shown).

---

## Accessibility & keyboard shortcuts

* `n` or `/` → focus the new-task input
* `Enter` in input → add task
* `Ctrl/Cmd + Enter` → add task
* Focused task:

  * `Enter` / `Space` → toggle complete
  * `E` → edit inline
  * `Delete` → delete (with confirmation)
* Elements include ARIA roles and `aria-checked` where applicable; visible focus outlines and sensible hit areas are present.

---

## Contributing

Contributions are welcome! Suggested workflow:

1. Fork the repo
2. Create a branch: `git checkout -b feature/my-feature`
3. Make changes, commit: `git commit -am "Add feature"`
4. Push and open a pull request

Please keep changes focused, and include screenshots or a short demo for visual tweaks.

---

## License

This project is available under the **MIT License**. See `LICENSE` (or add one) if you want to include it.

---

## Credits

* UI & behavior: inspired by common todo patterns and small UI niceties (keyboard shortcuts, drag & drop, local persistence).
* Built with ❤️ using plain HTML/CSS/JavaScript.

---