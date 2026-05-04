// ============================================================
// Execution logging to Google Spreadsheet
// ============================================================

function ensureLogSheet(config: SystemConfig): GoogleAppsScript.Spreadsheet.Sheet {
  const ss = SpreadsheetApp.openById(config.logSpreadsheetId);
  let sheet = ss.getSheetByName('LogSheet');
  if (!sheet) {
    sheet = ss.insertSheet('LogSheet');
    sheet.appendRow([
      'timestamp', 'keyword', 'status', 'article_path',
      'wp_post_id', 'wp_post_url', 'github_commit_sha',
      'error_message', 'duration_ms', 'ai_provider', 'image_provider'
    ]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function logRunResult(result: RunResult, config: SystemConfig): void {
  try {
    const sheet = ensureLogSheet(config);
    sheet.appendRow([
      result.timestamp,
      result.keyword,
      result.success ? 'success' : 'error',
      result.articlePath || '',
      result.wpPostId || '',
      result.wpPostUrl || '',
      result.githubCommitSha || '',
      result.errorMessage || '',
      result.durationMs,
      result.aiProvider,
      result.imageProvider,
    ]);
  } catch (e) {
    Logger.log(`Failed to write log: ${e}`);
  }
}

function buildRunResult(
  keyword: string,
  startTime: number,
  config: SystemConfig,
  overrides: Partial<RunResult> = {}
): RunResult {
  return {
    success: true,
    keyword,
    articlePath: '',
    wpPostId: 0,
    wpPostUrl: '',
    githubCommitSha: '',
    errorMessage: '',
    durationMs: Date.now() - startTime,
    aiProvider: config.aiProvider,
    imageProvider: config.imageProvider,
    timestamp: Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm:ss'),
    ...overrides,
  };
}
