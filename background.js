chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    // changeInfo.status is "loading" or "complete"
    if (changeInfo.status === 'complete' && tab.url) {
        // Check if the tab's URL matches any trigger URLs in our tasks
        chrome.storage.local.get('tasks', (result) => {
            const tasks = result.tasks ?? [];
            tasks.forEach(task => {
                if (tab.url.includes(task.triggerUrl)) {
                    chrome.storage.local.get('guildId', ({ guildId }) => {
                        if (!guildId) return; // don't do anything if not configured yet

                        fetch(`https://www.eliteronix.de/gamify-done?g=${guildId}&t=${task.taskName}`)
                            .then(() => {
                                console.log(`Task triggered: "${task.taskName}" by URL: ${tab.url}`);
                            })
                            .catch(err => {
                                console.error('Error triggering task:', err);
                            });
                    });
                }
            });
        });
    }
});