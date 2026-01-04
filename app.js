// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const todoCount = document.getElementById('todo-count');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');

// State
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// Initialize
function init() {
    render();
    todoForm.addEventListener('submit', handleAddTodo);
    clearCompletedBtn.addEventListener('click', handleClearCompleted);
    filterBtns.forEach(btn => {
        btn.addEventListener('click', handleFilterChange);
    });
}

// Save to localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Add new todo
function handleAddTodo(e) {
    e.preventDefault();
    const text = todoInput.value.trim();

    if (!text) return;

    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    todos.unshift(todo);
    saveTodos();
    render();
    todoInput.value = '';
    todoInput.focus();
}

// Toggle todo completion
function handleToggle(id) {
    todos = todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveTodos();
    render();
}

// Delete todo
function handleDelete(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    render();
}

// Clear completed todos
function handleClearCompleted() {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    render();
}

// Filter change
function handleFilterChange(e) {
    currentFilter = e.target.dataset.filter;
    filterBtns.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    render();
}

// Get filtered todos
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// Update todo count
function updateCount() {
    const activeCount = todos.filter(todo => !todo.completed).length;
    const totalCount = todos.length;
    todoCount.textContent = `${activeCount} / ${totalCount} 件のタスク`;
}

// Render todo list
function render() {
    const filteredTodos = getFilteredTodos();

    if (filteredTodos.length === 0) {
        const message = currentFilter === 'all'
            ? 'タスクがありません'
            : currentFilter === 'active'
                ? '未完了のタスクがありません'
                : '完了したタスクがありません';
        todoList.innerHTML = `<li class="empty-message">${message}</li>`;
    } else {
        todoList.innerHTML = filteredTodos.map(todo => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <input
                    type="checkbox"
                    class="todo-checkbox"
                    ${todo.completed ? 'checked' : ''}
                    onchange="handleToggle(${todo.id})"
                >
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <button class="delete-btn" onclick="handleDelete(${todo.id})">×</button>
            </li>
        `).join('');
    }

    updateCount();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Start the app
init();
