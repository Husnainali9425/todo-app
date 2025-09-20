/* app.js
   Todo app with localStorage, filters, drag/drop, edit, keyboard shortcuts
*/

const STORAGE_KEY = 'todo.tasks.v1';

const $ = sel => document.querySelector(sel);
const $all = sel => Array.from(document.querySelectorAll(sel));

const newTaskInput = $('#new-task-input');
const addTaskBtn = $('#add-task-btn');
const todoListEl = $('#todo-list');
const filters = $all('.filter');
const clearCompletedBtn = $('#clear-completed');
const tasksCountEl = $('#tasks-count');

let tasks = loadTasks();
let currentFilter = 'all';

function loadTasks(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch(e) {
    console.error('Could not load tasks', e);
    return [];
  }
}

function saveTasks(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  updateCount();
}

function updateCount(){
  const left = tasks.filter(t => !t.completed).length;
  tasksCountEl.textContent = `${left} task${left===1 ? '' : 's'}`;
}

// helpers
function createId(){ return Math.random().toString(36).slice(2,9); }

function addTask(text){
  if(!text || !text.trim()) return;
  tasks.unshift({
    id: createId(),
    text: text.trim(),
    completed: false,
    createdAt: Date.now()
  });
  newTaskInput.value = '';
  saveTasks();
  render();
}

function toggleComplete(id){
  const t = tasks.find(x => x.id === id);
  if(t) t.completed = !t.completed;
  saveTasks();
  render();
}

function deleteTask(id){
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function editTask(id, newText){
  const t = tasks.find(x => x.id === id);
  if(t){
    t.text = newText.trim();
    saveTasks();
    render();
  }
}

function clearCompleted(){
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  render();
}

function reorderTasks(fromIndex, toIndex){
  if(fromIndex === toIndex) return;
  const [moved] = tasks.splice(fromIndex, 1);
  tasks.splice(toIndex, 0, moved);
  saveTasks();
  render();
}

// render
function render(){
  todoListEl.innerHTML = '';
  const visible = tasks.filter(t => {
    if(currentFilter === 'active') return !t.completed;
    if(currentFilter === 'completed') return t.completed;
    return true;
  });

  visible.forEach((task, visibleIdx) => {
    // compute index in original array for reorder
    const idx = tasks.findIndex(x => x.id === task.id);

    const li = document.createElement('li');
    li.className = 'todo-item';
    li.draggable = true;
    li.dataset.index = idx;
    li.tabIndex = 0;
    li.role = 'listitem';
    li.setAttribute('aria-checked', String(!!task.completed));

    // left group
    const left = document.createElement('div');
    left.className = 'todo-left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!task.completed;
    checkbox.setAttribute('aria-label','Mark as done');
    checkbox.addEventListener('change', () => {
      toggleComplete(task.id);
    });

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = task.text;
    text.contentEditable = false;
    if(task.completed) text.classList.add('completed');
    text.setAttribute('tabindex', '-1');

    left.appendChild(checkbox);
    left.appendChild(text);

    // actions
    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn';
    editBtn.title = 'Edit (or press E)';
    editBtn.innerHTML = '✎';
    editBtn.addEventListener('click', () => startEditing(text, task.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'icon-btn';
    deleteBtn.title = 'Delete (or press Del)';
    deleteBtn.innerHTML = '🗑';
    deleteBtn.addEventListener('click', () => {
      if(confirm('Delete this task?')) deleteTask(task.id);
    });

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(left);
    li.appendChild(actions);

    // drag and drop handlers
    li.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', String(idx));
      e.dataTransfer.effectAllowed = 'move';
      li.classList.add('dragging');
    });
    li.addEventListener('dragend', () => li.classList.remove('dragging'));

    li.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    });

    li.addEventListener('drop', (e) => {
      e.preventDefault();
      const from = Number(e.dataTransfer.getData('text/plain'));
      const to = Number(li.dataset.index);
      reorderTasks(from, to);
    });

    // keyboard support when li focused
    li.addEventListener('keydown', (e) => {
      if(e.key === 'Enter'){
        // toggle complete
        toggleComplete(task.id);
        e.preventDefault();
      } else if(e.key === 'e' || e.key === 'E'){
        startEditing(text, task.id);
        e.preventDefault();
      } else if(e.key === 'Delete'){
        if(confirm('Delete this task?')) deleteTask(task.id);
        e.preventDefault();
      } else if(e.key === ' '){
        // space also toggles (prevent page scroll)
        toggleComplete(task.id);
        e.preventDefault();
      }
    });

    todoListEl.appendChild(li);
  });

  updateCount();
  // update active filter class
  filters.forEach(f => f.classList.toggle('active', f.dataset.filter === currentFilter));
}

// editing logic: make span contentEditable and save on blur or Enter
function startEditing(textSpan, id){
  textSpan.contentEditable = 'true';
  textSpan.classList.add('editing');
  textSpan.focus();

  // place caret at end
  const range = document.createRange();
  range.selectNodeContents(textSpan);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);

  function finishEdit(){
    textSpan.contentEditable = 'false';
    textSpan.classList.remove('editing');
    editTask(id, textSpan.textContent);
    textSpan.removeEventListener('blur', onBlur);
    textSpan.removeEventListener('keydown', onKey);
  }

  function onBlur(){ finishEdit(); }
  function onKey(e){
    if(e.key === 'Enter'){
      e.preventDefault();
      finishEdit();
    } else if(e.key === 'Escape'){
      // cancel: revert to saved text
      const t = tasks.find(x => x.id === id);
      textSpan.textContent = t ? t.text : textSpan.textContent;
      textSpan.blur();
    }
  }

  textSpan.addEventListener('blur', onBlur);
  textSpan.addEventListener('keydown', onKey);
}

// UI wiring
addTaskBtn.addEventListener('click', () => addTask(newTaskInput.value));
newTaskInput.addEventListener('keydown', (e) => {
  if(e.key === 'Enter'){
    addTask(newTaskInput.value);
  } else if(e.key === 'Escape'){
    newTaskInput.value = '';
    newTaskInput.blur();
  }
});

// filters
filters.forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearCompletedBtn.addEventListener('click', () => {
  if(confirm('Remove all completed tasks?')) clearCompleted();
});

// global keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // focus input: 'n' or '/'
  if(e.key === 'n' || (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA')){
    newTaskInput.focus();
    e.preventDefault();
    return;
  }
  // shortcut: Ctrl+Enter adds input value
  if((e.ctrlKey || e.metaKey) && e.key === 'Enter'){
    addTask(newTaskInput.value);
  }
});

// initial render
render();
