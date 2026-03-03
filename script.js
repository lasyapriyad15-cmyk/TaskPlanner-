let tasks = JSON.parse(localStorage.getItem('proTasks')) || [];

function addTask() {
    const title = document.getElementById('taskInput').value;
    const start = document.getElementById('startDate').value;
    const end = document.getElementById('endDate').value;
    const priority = document.getElementById('priorityInput').value;

    if (!title || !start || !end) return alert("Please fill all fields");

    const newTask = {
        id: Date.now(),
        title,
        start,
        end,
        priority: parseInt(priority),
        completed: false
    };

    tasks.push(newTask);
    saveAndRender();
    
    // Reset fields
    document.getElementById('taskInput').value = '';
}

function getTaskDetails(task) {
    const today = new Date().setHours(0,0,0,0);
    const startDate = new Date(task.start).setHours(0,0,0,0);
    const endDate = new Date(task.end).setHours(0,0,0,0);
    
    let status = "Pending";
    let statusClass = "status-pending";

    if (task.completed) {
        status = "Completed";
        statusClass = "status-completed";
    } else if (endDate < today) {
        status = "Overdue";
        statusClass = "status-overdue";
    } else if (today >= startDate && today <= endDate) {
        status = "In Progress";
        statusClass = "status-inprogress";
    }

    // Progress Indicator calculation
    const diffTime = endDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    let timeLabel = diffDays > 0 ? `${diffDays} days left` : (diffDays === 0 ? "Due Today" : "Overdue");

    return { status, statusClass, timeLabel };
}

function renderTasks() {
    const list = document.getElementById('taskList');
    list.innerHTML = '';
    
    const sortBy = document.getElementById('sortSelect').value;
    
    // Sorting Logic
    let sortedTasks = [...tasks].sort((a, b) => {
        if (sortBy === 'priority') return b.priority - a.priority;
        return new Date(a[sortBy]) - new Date(b[sortBy]);
    });

    let counts = { total: tasks.length, done: 0, pending: 0 };

    sortedTasks.forEach(task => {
        const { status, statusClass, timeLabel } = getTaskDetails(task);
        if (task.completed) counts.done++; else counts.pending++;

        const li = document.createElement('li');
        li.className = `task-item prio-${task.priority} ${task.completed ? 'completed-item' : ''}`;
        
        li.innerHTML = `
            <div>
                <span class="badge ${statusClass}">${status}</span>
                <div><strong>${task.title}</strong></div>
                <small>${task.start} ➔ ${task.end}</small>
                <span class="time-left">${task.completed ? '' : timeLabel}</span>
            </div>
            <div class="actions">
                <button onclick="toggleTask(${task.id})" style="color:green; border:none; background:none; cursor:pointer; font-size:1.2rem;">✔</button>
                <button onclick="deleteTask(${task.id})" style="color:red; border:none; background:none; cursor:pointer; font-size:1.2rem; margin-left:10px;">🗑</button>
            </div>
        `;
        list.appendChild(li);
    });

    // Update Counters
    document.getElementById('totalCount').innerText = counts.total;
    document.getElementById('completedCount').innerText = counts.done;
    document.getElementById('pendingCount').innerText = counts.pending;
}

function toggleTask(id) {
    tasks = tasks.map(t => t.id === id ? {...t, completed: !t.completed} : t);
    saveAndRender();
}

function deleteTask(id) {
    if(confirm("Delete this task?")) {
        tasks = tasks.filter(t => t.id !== id);
        saveAndRender();
    }
}

function saveAndRender() {
    localStorage.setItem('proTasks', JSON.stringify(tasks));
    renderTasks();
}

// Initial Load
renderTasks();