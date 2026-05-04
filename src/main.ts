// ============================================================
// Main entry point for the affiliate blog automation system
// All functions here are exported as GAS trigger-callable
// ============================================================

// Main function called by GAS time-based trigger
function runAffiliateBlog(): void {
  const startTime = Date.now();
  Logger.log('=== Affiliate Blog Automation Started ===');

  let config: SystemConfig;
  try {
    config = loadConfig();
  } catch (e) {
    Logger.log(`FATAL: Config loading failed: ${e}`);
    throw e;
  }

  const keywords = getNextKeywords(config);
  if (keywords.length === 0) {
    Logger.log('No active keywords found. Add keywords to the KeywordSheet spreadsheet.');
    return;
  }

  Logger.log(`Processing ${keywords.length} keyword(s): ${keywords.map(k => k.keyword).join(', ')}`);

  for (const kw of keywords) {
    // 5-minute wall-clock guard (GAS limit is 6 minutes)
    if (Date.now() - startTime > 300_000) {
      Logger.log('Approaching 5-minute limit, stopping early');
      break;
    }

    const kwStart = Date.now();
    Logger.log(`\n--- Processing keyword: "${kw.keyword}" ---`);

    try {
      const result = processKeyword(kw, config, kwStart);
      logRunResult(result, config);
      updateKeywordLastUsed(kw.rowIndex, result.articlePath, config);
      Logger.log(`✓ Success: ${result.articlePath} (${result.durationMs}ms)`);
    } catch (e) {
      const result = buildRunResult(kw.keyword, kwStart, config, {
        success: false,
        errorMessage: String(e),
      });
      logRunResult(result, config);
      Logger.log(`✗ Error for "${kw.keyword}": ${e}`);
    }
  }

  Logger.log(`\n=== Finished in ${Date.now() - startTime}ms ===`);
}

function processKeyword(
  kw: KeywordConfig,
  config: SystemConfig,
  startTime: number
): RunResult {
  const slug = generateSlug(kw.keyword);
  const imagePath = `docs/images/${slug}.png`;
  const articlePath = `docs/articles/${slug}.html`;
  let githubCommitSha = '';
  let wpPostId = 0;
  let wpPostUrl = '';

  // Step 1: Search for products
  Logger.log('Step 1: Searching products...');
  const products = searchProducts(kw.keyword, config.productsPerArticle, config);
  Logger.log(`Found ${products.length} products`);

  // Step 2: Generate article content with AI
  Logger.log('Step 2: Generating article content...');
  const content = generateArticleContent(products, kw.keyword, config);
  Logger.log(`Generated title: ${content.title}`);

  // Step 3: Generate eyecatch image
  Logger.log('Step 3: Generating eyecatch image...');
  let imageBlob: GoogleAppsScript.Base.Blob | null = null;
  try {
    imageBlob = generateEyecatchImage(content.imagePrompt, config);
    Logger.log('Eyecatch image generated');
  } catch (e) {
    Logger.log(`Warning: Image generation failed: ${e}`);
  }

  // Step 4: Build article HTML
  Logger.log('Step 4: Building article HTML...');
  const articleHtml = buildArticleHtml(content, products, imagePath, slug, config);

  // Step 5a: Push to GitHub Pages
  Logger.log('Step 5a: Pushing to GitHub Pages...');
  try {
    if (imageBlob) {
      pushBlobToGitHub(imagePath, imageBlob, `Add eyecatch: ${kw.keyword}`, config);
    }
    githubCommitSha = pushTextFileToGitHub(
      articlePath,
      articleHtml,
      `Add article: ${content.title}`,
      config
    );
    Logger.log(`GitHub commit: ${githubCommitSha}`);

    // Update site index
    updateSiteIndex(content.title, articlePath, content.metaDescription, slug, config);
  } catch (e) {
    Logger.log(`Warning: GitHub Pages push failed: ${e}`);
  }

  // Step 5b: Post to WordPress
  Logger.log('Step 5b: Posting to WordPress...');
  if (config.wpSiteUrl && config.wpUsername && config.wpAppPassword) {
    try {
      const wpPost = postToWordPress(content, products, imageBlob, slug, config);
      wpPostId = wpPost.id;
      wpPostUrl = wpPost.link;
      Logger.log(`WordPress post created: ${wpPost.link}`);
    } catch (e) {
      Logger.log(`Warning: WordPress post failed: ${e}`);
    }
  } else {
    Logger.log('WordPress credentials not configured, skipping WP post');
  }

  // Step 6: Post to SNS
  Logger.log('Step 6: Posting to SNS...');
  const publicUrl = config.siteUrl
    ? `${config.siteUrl}/articles/${slug}.html`
    : (wpPostUrl || '');

  if (publicUrl) {
    postArticleToSns(publicUrl, content.title, config);
  } else {
    Logger.log('No public URL available for SNS post');
  }

  return buildRunResult(kw.keyword, startTime, config, {
    success: true,
    articlePath,
    wpPostId,
    wpPostUrl,
    githubCommitSha,
  });
}

// ============================================================
// Manual test functions (run from GAS editor)
// ============================================================

function testConfig(): void {
  const config = loadConfig();
  Logger.log('Config loaded successfully');
  Logger.log(`AI Provider: ${config.aiProvider}`);
  Logger.log(`Image Provider: ${config.imageProvider}`);
  Logger.log(`Affiliate Provider: ${config.affiliateProvider}`);
  Logger.log(`WordPress: ${config.wpSiteUrl || '(not configured)'}`);
  Logger.log(`GitHub: ${config.githubRepoOwner}/${config.githubRepoName}`);
}

function testRakuten(): void {
  const config = loadConfig();
  const products = searchRakutenProducts('コーヒーメーカー', 3, config);
  Logger.log(`Found ${products.length} products:`);
  products.forEach((p, i) => Logger.log(`  ${i + 1}. ${p.itemName} - ¥${p.itemPrice}`));
}

function testContentGeneration(): void {
  const config = loadConfig();
  const products = searchProducts('コーヒーメーカー おすすめ', 3, config);
  const content = generateArticleContent(products, 'コーヒーメーカー おすすめ', config);
  Logger.log(`Title: ${content.title}`);
  Logger.log(`Meta: ${content.metaDescription}`);
  Logger.log(`Tags: ${content.tags.join(', ')}`);
}

function testSingleRun(): void {
  const config = loadConfig();
  // Run with the first keyword from the spreadsheet (dry-run: uses draft status)
  const keywords = getNextKeywords(config);
  if (keywords.length === 0) {
    Logger.log('No keywords found');
    return;
  }
  const kw = keywords[0];
  Logger.log(`Test run for keyword: ${kw.keyword}`);
  const result = processKeyword(kw, config, Date.now());
  Logger.log(`Result: ${JSON.stringify(result)}`);
}
