document.addEventListener('DOMContentLoaded', function () {
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const emptyImage = document.querySelector('.empty-image');
    const progressBar = document.getElementById('progress');
    const progressNumbers = document.getElementById('numbers');
    const STORAGE_KEY = 'todo_tasks_v1';

    let wasAllCompleted = false;

    const toggleEmptyImage = () => {
        const isEmpty = taskList.children.length === 0;
        emptyImage.style.display = isEmpty ? 'block' : 'none';
        emptyImage.style.width = isEmpty ? '180px' : '';
    };

    const launchFireworks = () => {
        if (typeof confetti !== 'function') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const duration = 1200;
        const end = Date.now() + duration;

        const frame = () => {
            confetti({
                particleCount: 4,
                angle: 60,
                spread: 55,
                origin: { x: 0, y: 0.7 },
            });
            confetti({
                particleCount: 4,
                angle: 120,
                spread: 55,
                origin: { x: 1, y: 0.7 },
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        };

        frame();
    };

    const updateProgress = (checkCompletion = true) => {
        const totalTasks = taskList.children.length;
        const completedTasks = checkCompletion
            ? taskList.querySelectorAll('li.completed').length
            : 0;

        progressBar.style.width = totalTasks
            ? `${(completedTasks / totalTasks) * 100}%`
            : '0%';

        progressNumbers.textContent = `${completedTasks} / ${totalTasks}`;

        const allCompleted = totalTasks > 0 && completedTasks === totalTasks;
        if (allCompleted && !wasAllCompleted) {
            launchFireworks();
        }
        wasAllCompleted = allCompleted;
    };

    const saveTasks = () => {
        const tasks = [...taskList.querySelectorAll('li')].map((li) => ({
            text: li.querySelector('.task-text').textContent,
            completed: li.querySelector('.task-checkbox').checked,
        }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    };

    const createTaskElement = (taskText, completed = false) => {
        const li = document.createElement('li');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = completed;

        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = taskText;

        const buttonsDiv = document.createElement('div');
        buttonsDiv.className = 'task-buttons';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'edit-task-btn';
        editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'delete-task-btn';
        deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';

        buttonsDiv.append(editBtn, deleteBtn);
        li.append(checkbox, span, buttonsDiv);

        const syncCompletedState = () => {
            const isCompleted = checkbox.checked;
            li.classList.toggle('completed', isCompleted);
            editBtn.disabled = isCompleted;
        };

        syncCompletedState();

        checkbox.addEventListener('change', () => {
            syncCompletedState();
            saveTasks();
            updateProgress();
        });

        deleteBtn.addEventListener('click', () => {
            li.remove();
            saveTasks();
            toggleEmptyImage();
            updateProgress();
        });

        editBtn.addEventListener('click', () => {
            const updated = prompt('Edit task:', span.textContent);
            if (updated !== null && updated.trim() !== '') {
                span.textContent = updated.trim();
                saveTasks();
                updateProgress();
            }
        });

        return li;
    };

    const loadTasks = () => {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            saved.forEach((task) => {
                taskList.appendChild(createTaskElement(task.text, task.completed));
            });
        } catch {
            localStorage.removeItem(STORAGE_KEY);
        }
        toggleEmptyImage();
        updateProgress();
    };

    const addTask = (event) => {
        event.preventDefault();
        const taskText = taskInput.value.trim();
        if (!taskText) return;

        taskList.appendChild(createTaskElement(taskText));
        taskInput.value = '';
        saveTasks();
        toggleEmptyImage();
        updateProgress();
    };

    loadTasks();

    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addTask(e);
        }
    });
});