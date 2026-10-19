
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");
const searchInput = document.getElementById("searchInput");

const errorModal = document.getElementById("errorModal");
const closeError = document.getElementById("closeError");
const okError = document.getElementById("okError");

// Load saved tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Close the validation popup
closeError.addEventListener("click", function () {
    errorModal.hidden = true;
});

okError.addEventListener("click", function () {
    errorModal.hidden = true;
});

// Add a new task
taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const description = taskInput.value.trim();
    const date = taskDate.value;
    const time = taskTime.value;

    if (!description || !date || !time) {
        errorModal.hidden = false;
        return;
    }

    errorModal.hidden = true;

    tasks.push({
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        description: description,
        date: date,
        time: time
    });

    saveTasks();
    taskForm.reset();
    displayTasks();
});

// Save tasks in localStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Format date as DD/MM/YYYY
function formatDate(dateString) {
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
}

// Format time in 12-hour format
function formatTime(timeString) {
    const [hours, minutes] = timeString.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    }).toLowerCase();
}

// Creating a task element
function createTaskElement(task) {
    const item = document.createElement("div");
    item.className = "task-item";

    const details = document.createElement("div");
    details.className = "task-details";

    const description = document.createElement("span");
    description.className = "task-description";
    description.textContent = task.description;

    const time = document.createElement("span");
    time.className = "task-time";
    time.textContent = " at " + formatTime(task.time);

    details.append(description, time);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "edit-button";
    editButton.textContent = "Edit";
    editButton.type = "button";

    editButton.addEventListener("click", function () {
        const input = document.createElement("input");
        input.type = "text";
        input.value = task.description;
        input.className = "edit-input";
        input.setAttribute("aria-label", "Edit task description");

        const saveButton = document.createElement("button");
        saveButton.type = "button";
        saveButton.textContent = "Save";
        saveButton.className = "edit-button";

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.textContent = "Cancel";
        cancelButton.className = "delete-button";

        function saveEdit() {
            const updatedDescription = input.value.trim();

            if (updatedDescription === "") {
                input.focus();
                return;
            }

            task.description = updatedDescription;
            saveTasks();
            displayTasks();
        }

        saveButton.addEventListener("click", saveEdit);

        input.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                event.preventDefault();
                saveEdit();
            }
            if (event.key === "Escape") {
                displayTasks();
            }
        });

        cancelButton.addEventListener("click", function () {
            displayTasks();
        });

        details.replaceChild(input, description);
        actions.replaceChildren(saveButton, cancelButton);
        input.focus();
        input.select();
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";

    deleteButton.addEventListener("click", function () {
        tasks = tasks.filter(function (item) {
            return item.id !== task.id;
        });

        saveTasks();
        displayTasks();
    });

    actions.append(editButton, deleteButton);
    item.append(details, actions);

    return item;
}

// Grouping tasks by date and display their headings
function displayDateGroups(container, taskList) {
    container.innerHTML = "";

    const groupedTasks = {};

    taskList.forEach(function (task) {
        if (!groupedTasks[task.date]) {
            groupedTasks[task.date] = [];
        }

        groupedTasks[task.date].push(task);
    });

    const dates = Object.keys(groupedTasks).sort();

    dates.forEach(function (date) {
        const dateGroup = document.createElement("div");
        dateGroup.className = "date-group";

        const heading = document.createElement("h3");
        heading.className = "date-heading";
        heading.textContent = formatDate(date);

        dateGroup.appendChild(heading);

        groupedTasks[date].sort(function (a, b) {
            return a.time.localeCompare(b.time);
        });

        groupedTasks[date].forEach(function (task) {
            dateGroup.appendChild(createTaskElement(task));
        });

        container.appendChild(dateGroup);
    });
}

// Displaying tasks in the correct sections
function displayTasks() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    const todayDate = `${year}-${month}-${day}`;

    const search = searchInput.value.trim().toLowerCase();

    const filteredTasks = tasks.filter(function (task) {
        return task.description.toLowerCase().includes(search);
    });

    const todayList = filteredTasks.filter(function (task) {
        return task.date === todayDate;
    });

    const dueList = filteredTasks.filter(function (task) {
        return task.date < todayDate;
    });

    const upcomingList = filteredTasks.filter(function (task) {
        return task.date > todayDate;
    });

    displayDateGroups(
        document.getElementById("todayTasks"),
        todayList
    );

    displayDateGroups(
        document.getElementById("dueTasks"),
        dueList
    );

    displayDateGroups(
        document.getElementById("upcomingTasks"),
        upcomingList
    );

    document.getElementById("todaySection").hidden =
        todayList.length === 0;

    document.getElementById("dueSection").hidden =
        dueList.length === 0;

    document.getElementById("upcomingSection").hidden =
        upcomingList.length === 0;

    const emptyMessage = document.getElementById("emptyMessage");
    emptyMessage.hidden = filteredTasks.length > 0;

    if (tasks.length === 0) {
        emptyMessage.textContent = "No tasks yet. Add a task to get started!";
    } else {
        emptyMessage.textContent = "No matching tasks found.";
    }
}

// Search tasks as the user types
searchInput.addEventListener("input", displayTasks);

// Display saved tasks when the page opens
displayTasks();
