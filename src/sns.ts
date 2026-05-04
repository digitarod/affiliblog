// ============================================================
// SNS posting orchestrator (X + Threads)
// ============================================================

interface SnsResult {
  xSuccess: boolean;
  xPostId: string;
  xError: string;
  threadsSuccess: boolean;
  threadsPostId: string;
  threadsError: string;
}

function postArticleToSns(articleUrl: string, title: string, config: SystemConfig): SnsResult {
  const text = buildSnsText(title, articleUrl, config.snsHashtags);
  const result: SnsResult = {
    xSuccess: false,
    xPostId: '',
    xError: '',
    threadsSuccess: false,
    threadsPostId: '',
    threadsError: '',
  };

  // Post to X (Twitter)
  if (config.xApiKey && config.xAccessToken) {
    try {
      result.xPostId = postTweet(text, config);
      result.xSuccess = true;
      Logger.log(`X post successful: ${result.xPostId}`);
    } catch (e) {
      result.xError = String(e);
      Logger.log(`X post failed: ${e}`);
    }
  } else {
    Logger.log('X credentials not configured, skipping X post');
  }

  // Post to Threads
  if (config.threadsAccessToken && config.threadsUserId) {
    try {
      result.threadsPostId = postToThreads(text, config);
      result.threadsSuccess = true;
      Logger.log(`Threads post successful: ${result.threadsPostId}`);
    } catch (e) {
      result.threadsError = String(e);
      Logger.log(`Threads post failed: ${e}`);
    }
  } else {
    Logger.log('Threads credentials not configured, skipping Threads post');
  }

  return result;
}
