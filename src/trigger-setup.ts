// ============================================================
// GAS trigger management
// Called manually from GAS editor to install/remove triggers
// ============================================================

function setupTriggers(): void {
  // Remove all existing triggers first to avoid duplicates
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));

  const config = loadConfig();
  const builder = ScriptApp.newTrigger('runAffiliateBlog').timeBased();

  if (config.triggerInterval === 'weekly') {
    builder.onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).create();
    Logger.log('Weekly trigger set: Every Monday at 8:00 AM JST');
  } else {
    builder.everyDays(1).atHour(8).create();
    Logger.log('Daily trigger set: Every day at 8:00 AM JST');
  }
}

function removeTriggers(): void {
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(t => ScriptApp.deleteTrigger(t));
  Logger.log(`Removed ${triggers.length} trigger(s)`);
}

function listTriggers(): void {
  const triggers = ScriptApp.getProjectTriggers();
  if (triggers.length === 0) {
    Logger.log('No triggers installed');
    return;
  }
  triggers.forEach(t => {
    Logger.log(`Trigger: ${t.getHandlerFunction()} | Type: ${t.getEventType()}`);
  });
}

