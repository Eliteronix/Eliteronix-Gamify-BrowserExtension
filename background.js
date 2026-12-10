const COOLDOWN_MS = 15 * 60 * 1000; // 15 minutes per task

// Guards against near-simultaneous events passing the storage check twice
const inFlight = new Set();

async function claimCooldown(taskName) {
    if (inFlight.has(taskName)) return false;
    inFlight.add(taskName);
    try {
        const { lastTriggered = {} } = await chrome.storage.local.get('lastTriggered');
        const now = Date.now();
        if (now - (lastTriggered[taskName] ?? 0) < COOLDOWN_MS) return false;
        lastTriggered[taskName] = now;
        await chrome.storage.local.set({ lastTriggered });
        return true;
    } finally {
        inFlight.delete(taskName);
    }
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    // changeInfo.status is "loading" or "complete"
    if (changeInfo.status !== 'complete' || !tab.url) return;

    const { tasks = [], guildId } = await chrome.storage.local.get(['tasks', 'guildId']);
    if (!guildId) return; // don't do anything if not configured yet

    for (const task of tasks) {
        if (!task.triggerUrl || !task.taskName) continue;
        if (!tab.url.includes(task.triggerUrl)) continue;

        if (!(await claimCooldown(task.taskName))) {
            console.log(`Task "${task.taskName}" on cooldown, skipped`);
            continue;
        }

        fetch(`https://www.eliteronix.de/gamify-done?g=${encodeURIComponent(guildId)}&t=${encodeURIComponent(task.taskName)}`)
            .then(() => {
                console.log(`Task triggered: "${task.taskName}" by URL: ${tab.url}`);
            })
            .catch(err => {
                console.error('Error triggering task:', err);
            });
    }
});
