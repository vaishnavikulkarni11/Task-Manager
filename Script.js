let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const searchInput = document.getElementById('search-input');
const filterStatus = document.getElementById('filter-status');
const filterCategory = document.getElementById('filter-category');
const themeToggle = document.getElementById('theme-toggle');

// Load theme
if(localStorage.getItem('theme') === 'dark') document.body.classList.add('dark');
themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
  themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
});

// Add Task
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const taskText = document.getElementById('task-input').value.trim();
  if(taskText === '') return alert('Task cannot be empty!');

  const newTask = {
    id: Date.now(),
    text: taskText,
    category: document.getElementById('category-select').value,
    priority: document.getElementById('priority-select').value,
    dueDate: document.getElementById('due-date').value,
    completed: false,
    createdAt: new Date().toISOString()
  };
  tasks.push(newTask);
  saveAndRender();
  taskForm.reset();
});

// Render Tasks
function renderTasks() {
  const search = searchInput.value.toLowerCase();
  const statusFilter = filterStatus.value;
  const categoryFilter = filterCategory.value;

  let filteredTasks = tasks.filter(task => {
    const matchSearch = task.text.toLowerCase().includes(search);
    const matchStatus = statusFilter === 'all' || 
      (statusFilter === 'completed' && task.completed) || 
      (statusFilter === 'pending' && !task.completed);
    const matchCategory = categoryFilter === 'all' || task.category === categoryFilter;
    return matchSearch && matchStatus && matchCategory;
  });

  taskList.innerHTML = '';
  filteredTasks.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item priority-${task.priority}`;
    li.innerHTML = `
      <div class="task-info ${task.completed ? 'completed' : ''}">
        <h3>${task.text}</h3>
        <div class="task-meta">
          Category: ${task.category} | Priority: ${task.priority} 
          ${task.dueDate ? `| Due: ${task.dueDate}` : ''}
        </div>
      </div>
      <div class="task-actions">
        <button class="btn-complete" onclick="toggleComplete(${task.id})">
          ${task.completed ? 'Undo' : 'complete'}
        </button>
        <button class="btn-edit" onclick="editTask(${task.id})">Edit</button>
        <button class="btn-delete" onclick="deleteTask(${task.id})">Delete</button>
      </div>
    `;
    taskList.appendChild(li);
  });
  updateStats();
}

// Edit Task
function editTask(id) {
  const task = tasks.find(t => t.id === id);
  const newText = prompt('Edit task:', task.text);
  if(newText && newText.trim() !== '') {
    task.text = newText.trim();
    saveAndRender();
  }
}

// Delete Task
function deleteTask(id) {
  if(confirm('Delete this task?')) {
    tasks = tasks.filter(t => t.id !== id);
    saveAndRender();
  }
}

// Toggle Complete
function toggleComplete(id) {
  const task = tasks.find(t => t.id === id);
  task.completed = !task.completed;
  saveAndRender();
}

// Update Stats
function updateStats() {
  document.getElementById('total-count').textContent = tasks.length;
  document.getElementById('pending-count').textContent = tasks.filter(t => !t.completed).length;
  document.getElementById('completed-count').textContent = tasks.filter(t => t.completed).length;
}

// Save to LocalStorage
function saveAndRender() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
  renderTasks();
}

// Event listeners for search/filter
searchInput.addEventListener('input', renderTasks);
filterStatus.addEventListener('change', renderTasks);
filterCategory.addEventListener('change', renderTasks);

// Initial load
renderTasks();