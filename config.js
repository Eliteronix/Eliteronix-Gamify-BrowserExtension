const guildId = document.getElementById('guildId');
const tasksDiv = document.getElementById('tasks');

// ── Guild Id ────────────────────────────────────────────
chrome.storage.local.get('guildId', (result) => {
  if (result.guildId) guildId.value = result.guildId;
});

guildId.addEventListener('input', () => {
  chrome.storage.local.set({ guildId: guildId.value });
});

// ── Tasks ───────────────────────────────────────────────
function addTaskRow(triggerUrl = '', taskName = '') {
  const row = document.createElement('div');

  row.style.display = 'flex';
  row.style.gap = '8px';
  row.style.marginBottom = '8px';

  row.innerHTML = `
      <input type="url" placeholder="Trigger URL" value="${triggerUrl}" />
      <input type="text" placeholder="Task Name" value="${taskName}" />
  `;
  tasksDiv.appendChild(row);

  const [urlField, nameField] = row.querySelectorAll('input');

  function onChange() {
    saveTasks();
    // If this is the last row and both fields are filled, add a new empty row
    const isLastRow = row === tasksDiv.lastChild;
    if (isLastRow && urlField.value && nameField.value) {
      addTaskRow();
    }
  }

  urlField.addEventListener('input', onChange);
  nameField.addEventListener('input', onChange);
}

function saveTasks() {
  const rows = tasksDiv.querySelectorAll('div');
  const tasks = [...rows].map(row => {
    const [url, name] = row.querySelectorAll('input');
    return { triggerUrl: url.value, taskName: name.value };
  }).filter(t => t.triggerUrl || t.taskName); // skip fully empty rows
  chrome.storage.local.set({ tasks });
}

function loadTasks() {
  chrome.storage.local.get('tasks', (result) => {
    const tasks = result.tasks ?? [];
    // Load saved tasks, then always add one empty row at the end
    tasks.forEach(t => addTaskRow(t.triggerUrl, t.taskName));
    addTaskRow(); // empty row ready for input
  });
}

loadTasks();