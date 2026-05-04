// ============================================================
// Configuration loading from GAS Script Properties
// ============================================================

function loadConfig(): SystemConfig {
  const props = PropertiesService.getScriptProperties().getProperties();

  function required(key: string): string {
    const val = props[key];
    if (!val) throw new Error(`Missing required Script Property: ${key}`);
    return val;
  }

  function optional(key: string, defaultValue: string = ''): string {
    return props[key] || defaultValue;
  }

  function optionalInt(key: string, defaultValue: number): number {
    const val = props[key];
    return val ? parseInt(val, 10) : defaultValue;
  }

  const affiliateProvider = (optional('AFFILIATE_PROVIDER', 'rakuten') as SystemConfig['affiliateProvider']);
  const aiProvider = (optional('AI_PROVIDER', 'openai') as SystemConfig['aiProvider']);
  const imageProvider = (optional('IMAGE_PROVIDER', 'dall-e') as SystemConfig['imageProvider']);

  return {
    // Affiliate
    affiliateProvider,
    rakutenAppId: optional('RAKUTEN_APP_ID'),
    rakutenAffiliateId: optional('RAKUTEN_AFFILIATE_ID'),
    amazonAccessKey: optional('AMAZON_ACCESS_KEY'),
    amazonSecretKey: optional('AMAZON_SECRET_KEY'),
    amazonAssociateTag: optional('AMAZON_ASSOCIATE_TAG'),

    // Text AI
    aiProvider,
    openaiApiKey: optional('OPENAI_API_KEY'),
    chatgptModel: optional('CHATGPT_MODEL', 'gpt-4o'),
    geminiApiKey: optional('GEMINI_API_KEY'),
    geminiModel: optional('GEMINI_MODEL', 'gemini-1.5-pro'),

    // Image AI
    imageProvider,
    dallEModel: optional('DALL_E_MODEL', 'dall-e-3'),
    geminiImageModel: optional('GEMINI_IMAGE_MODEL', 'gemini-2.0-flash-exp-image-generation'),
    gcpProjectId: optional('GCP_PROJECT_ID'),
    falApiKey: optional('FAL_API_KEY'),
    falModel: optional('FAL_MODEL', 'fal-ai/flux/schnell'),

    // GitHub
    githubToken: required('GITHUB_TOKEN'),
    githubRepoOwner: required('GITHUB_REPO_OWNER'),
    githubRepoName: required('GITHUB_REPO_NAME'),
    githubBranch: optional('GITHUB_BRANCH', 'main'),

    // WordPress
    wpSiteUrl: optional('WP_SITE_URL'),
    wpUsername: optional('WP_USERNAME'),
    wpAppPassword: optional('WP_APP_PASSWORD'),
    wpPostStatus: (optional('WP_POST_STATUS', 'draft') as 'draft' | 'publish'),
    wpCategoryId: optionalInt('WP_CATEGORY_ID', 1),

    // SNS
    xApiKey: optional('X_API_KEY'),
    xApiSecret: optional('X_API_SECRET'),
    xAccessToken: optional('X_ACCESS_TOKEN'),
    xAccessTokenSecret: optional('X_ACCESS_TOKEN_SECRET'),
    threadsAccessToken: optional('THREADS_ACCESS_TOKEN'),
    threadsUserId: optional('THREADS_USER_ID'),
    snsHashtags: optional('SNS_HASHTAGS', '#アフィリエイト #おすすめ'),

    // General
    logSpreadsheetId: required('LOG_SPREADSHEET_ID'),
    keywordSpreadsheetId: required('KEYWORD_SPREADSHEET_ID'),
    productsPerArticle: optionalInt('PRODUCTS_PER_ARTICLE', 3),
    keywordsPerRun: optionalInt('KEYWORDS_PER_RUN', 1),
    triggerInterval: (optional('TRIGGER_INTERVAL', 'daily') as 'daily' | 'weekly'),
    siteTitle: optional('SITE_TITLE', 'お得なモノ選び'),
    siteUrl: optional('SITE_URL', ''),
  };
}

function getNextKeywords(config: SystemConfig): KeywordConfig[] {
  const ss = SpreadsheetApp.openById(config.keywordSpreadsheetId);
  const sheet = ss.getSheetByName('KeywordSheet') || ss.getSheets()[0];
  const data = sheet.getDataRange().getValues();
  const result: KeywordConfig[] = [];

  for (let i = 1; i < data.length && result.length < config.keywordsPerRun; i++) {
    const [keyword, genreId, status] = data[i];
    if (String(status).toLowerCase() !== 'active') continue;
    if (!keyword) continue;
    result.push({
      keyword: String(keyword),
      genreId: String(genreId || ''),
      rowIndex: i + 1,
    });
  }
  return result;
}

function updateKeywordLastUsed(rowIndex: number, articleUrl: string, config: SystemConfig): void {
  const ss = SpreadsheetApp.openById(config.keywordSpreadsheetId);
  const sheet = ss.getSheetByName('KeywordSheet') || ss.getSheets()[0];
  const now = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm:ss');
  sheet.getRange(rowIndex, 4).setValue(now);
  sheet.getRange(rowIndex, 5).setValue(articleUrl);
}

function ensureKeywordSheetHeaders(config: SystemConfig): void {
  const ss = SpreadsheetApp.openById(config.keywordSpreadsheetId);
  let sheet = ss.getSheetByName('KeywordSheet');
  if (!sheet) {
    sheet = ss.insertSheet('KeywordSheet');
    sheet.appendRow(['keyword', 'genre_id', 'status', 'last_used', 'article_url']);
  }
}
