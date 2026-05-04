// ============================================================
// GitHub Pages site index updater
// ============================================================

const ARTICLE_LIST_START = '<!-- ARTICLE_LIST_START -->';
const ARTICLE_LIST_END = '<!-- ARTICLE_LIST_END -->';

function updateSiteIndex(
  title: string,
  articlePath: string,
  metaDescription: string,
  slug: string,
  config: SystemConfig
): void {
  const indexPath = 'docs/index.html';
  const indexContent = getGithubFileContent(indexPath, config);
  if (!indexContent) {
    Logger.log('index.html not found on GitHub, skipping site index update');
    return;
  }

  const articleUrl = `${config.siteUrl}/articles/${slug}.html`;
  const dateStr = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy年MM月dd日');

  const newCard = `
    <article class="article-card">
      <h2 class="article-card-title"><a href="${articleUrl}">${escapeHtml(title)}</a></h2>
      <p class="article-card-meta"><time datetime="${Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd')}">${dateStr}</time></p>
      <p class="article-card-excerpt">${escapeHtml(metaDescription)}</p>
      <a href="${articleUrl}" class="article-card-link">続きを読む →</a>
    </article>`;

  const startIdx = indexContent.indexOf(ARTICLE_LIST_START);
  const endIdx = indexContent.indexOf(ARTICLE_LIST_END);

  if (startIdx === -1 || endIdx === -1) {
    Logger.log('Article list markers not found in index.html, skipping update');
    return;
  }

  const before = indexContent.substring(0, startIdx + ARTICLE_LIST_START.length);
  const after = indexContent.substring(endIdx);
  const updatedContent = before + newCard + '\n    ' + after;

  pushTextFileToGitHub(
    indexPath,
    updatedContent,
    `Add article: ${title}`,
    config
  );
}
