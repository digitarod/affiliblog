// ============================================================
// HTML article builder for GitHub Pages + WordPress
// ============================================================

function buildArticleHtml(
  content: GeneratedContent,
  products: Product[],
  eyecatchImagePath: string,
  slug: string,
  config: SystemConfig
): string {
  const eyecatchUrl = eyecatchImagePath
    ? `${config.siteUrl}/${eyecatchImagePath}`
    : '';

  const productSections = content.productSections.map(section => buildProductSection(section)).join('\n');

  const comparisonTable = buildComparisonTable(content.productSections);

  const structuredData = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: content.title,
    description: content.metaDescription,
    numberOfItems: content.productSections.length,
    itemListElement: content.productSections.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: s.itemName,
      url: s.affiliateUrl,
    })),
  });

  const articleStructuredData = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: content.title,
    description: content.metaDescription,
    datePublished: Utilities.formatDate(new Date(), 'Asia/Tokyo', "yyyy-MM-dd'T'HH:mm:ssXXX"),
    author: { '@type': 'Organization', name: config.siteTitle },
    publisher: { '@type': 'Organization', name: config.siteTitle },
    image: eyecatchUrl || '',
  });

  const canonicalUrl = `${config.siteUrl}/articles/${slug}.html`;

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(content.title)} | ${escapeHtml(config.siteTitle)}</title>
  <meta name="description" content="${escapeHtml(content.metaDescription)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${canonicalUrl}">

  <!-- OGP -->
  <meta property="og:title" content="${escapeHtml(content.title)}">
  <meta property="og:description" content="${escapeHtml(content.metaDescription)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${canonicalUrl}">
  ${eyecatchUrl ? `<meta property="og:image" content="${eyecatchUrl}">` : ''}
  <meta property="og:site_name" content="${escapeHtml(config.siteTitle)}">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(content.title)}">
  <meta name="twitter:description" content="${escapeHtml(content.metaDescription)}">
  ${eyecatchUrl ? `<meta name="twitter:image" content="${eyecatchUrl}">` : ''}

  <link rel="stylesheet" href="${config.siteUrl}/assets/css/style.css">

  <!-- Structured Data -->
  <script type="application/ld+json">${structuredData}</script>
  <script type="application/ld+json">${articleStructuredData}</script>
</head>
<body>
  <header class="site-header">
    <div class="container">
      <a href="${config.siteUrl}/" class="site-title">${escapeHtml(config.siteTitle)}</a>
    </div>
  </header>

  <main class="main-content">
    <div class="container">
      <!-- Breadcrumb -->
      <nav class="breadcrumb" aria-label="パンくずリスト">
        <ol>
          <li><a href="${config.siteUrl}/">ホーム</a></li>
          <li>${escapeHtml(content.title)}</li>
        </ol>
      </nav>

      <article class="article">
        ${eyecatchUrl ? `<img src="${eyecatchUrl}" alt="${escapeHtml(content.title)}" class="eyecatch-image" width="1792" height="1024" loading="eager">` : ''}

        <h1 class="article-title">${escapeHtml(content.h1)}</h1>

        <p class="article-meta">
          <time datetime="${Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd')}">
            ${Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy年MM月dd日')}
          </time>
        </p>

        <!-- Affiliate Disclosure -->
        <div class="affiliate-disclosure">
          <p>※本記事には広告・プロモーションが含まれます。記事内のリンクから商品を購入すると、当サイトに報酬が入ることがあります。</p>
        </div>

        <!-- Introduction -->
        <section class="intro-section">
          ${content.intro}
        </section>

        <!-- Comparison Table -->
        ${comparisonTable}

        <!-- Product Sections -->
        <section class="product-sections">
          ${productSections}
        </section>

        <!-- Conclusion -->
        <section class="conclusion-section">
          <h2>まとめ</h2>
          ${content.conclusion}
        </section>
      </article>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <p><a href="${config.siteUrl}/">← ${escapeHtml(config.siteTitle)}トップへ戻る</a></p>
      <p class="footer-disclosure">※当サイトはアフィリエイト広告を利用しています。</p>
    </div>
  </footer>

  <script src="${config.siteUrl}/assets/js/main.js"></script>
</body>
</html>`;
}

function buildProductSection(section: ProductSection): string {
  const sourceBadge = section.source === 'rakuten'
    ? '<span class="badge badge-rakuten">楽天市場</span>'
    : section.source === 'amazon'
    ? '<span class="badge badge-amazon">Amazon</span>'
    : '<span class="badge badge-temu">Temu</span>';

  const starRating = buildStarRating(0);

  const prosHtml = section.pros.map(p => `<li>${escapeHtml(p)}</li>`).join('');
  const consHtml = section.cons.map(c => `<li>${escapeHtml(c)}</li>`).join('');

  return `
<div class="product-card" id="rank-${section.rank}">
  <div class="product-rank">第${section.rank}位</div>
  <h2 class="product-heading">${escapeHtml(section.heading)}</h2>
  <div class="product-layout">
    <div class="product-image-wrap">
      ${section.imageUrl
        ? `<a href="${section.affiliateUrl}" target="_blank" rel="noopener noreferrer sponsored">
             <img src="${section.imageUrl}" alt="${escapeHtml(section.itemName)}" class="product-image" loading="lazy" width="128" height="128">
           </a>`
        : ''}
      ${sourceBadge}
    </div>
    <div class="product-info">
      <p class="product-name">${escapeHtml(section.itemName)}</p>
      <p class="product-price">${escapeHtml(section.price)}</p>
      ${starRating}
      <a href="${section.affiliateUrl}" target="_blank" rel="noopener noreferrer sponsored" class="btn-buy">
        楽天市場で見る →
      </a>
    </div>
  </div>
  <div class="product-body">${section.body}</div>
  <div class="pros-cons">
    <div class="pros">
      <h3>✅ メリット</h3>
      <ul>${prosHtml}</ul>
    </div>
    <div class="cons">
      <h3>❌ デメリット</h3>
      <ul>${consHtml}</ul>
    </div>
  </div>
  <div class="product-cta">
    <a href="${section.affiliateUrl}" target="_blank" rel="noopener noreferrer sponsored" class="btn-buy btn-buy-large">
      ${escapeHtml(section.itemName)}を楽天で購入する →
    </a>
  </div>
</div>`;
}

function buildComparisonTable(sections: ProductSection[]): string {
  const headers = sections.map(s => `<th>${escapeHtml(s.heading)}</th>`).join('');
  const prices = sections.map(s => `<td>${escapeHtml(s.price)}</td>`).join('');
  const links = sections.map(s =>
    `<td><a href="${s.affiliateUrl}" target="_blank" rel="noopener noreferrer sponsored" class="btn-buy-small">詳細を見る</a></td>`
  ).join('');

  return `
<div class="comparison-table-wrap">
  <h2>商品比較一覧</h2>
  <div class="table-scroll">
    <table class="comparison-table">
      <thead>
        <tr>
          <th>項目</th>
          ${headers}
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>価格</td>
          ${prices}
        </tr>
        <tr>
          <td>購入</td>
          ${links}
        </tr>
      </tbody>
    </table>
  </div>
</div>`;
}

function buildStarRating(rating: number): string {
  if (rating <= 0) return '';
  const full = Math.floor(rating);
  const stars = '★'.repeat(full) + '☆'.repeat(5 - full);
  return `<p class="star-rating" aria-label="${rating}点">${stars} ${rating.toFixed(1)}</p>`;
}

// Build HTML content suitable for WordPress (no full HTML wrapper)
function buildWordPressContent(content: GeneratedContent, products: Product[]): string {
  const productSections = content.productSections.map(section => buildProductSection(section)).join('\n');
  const comparisonTable = buildComparisonTable(content.productSections);

  return `<!-- wp:html -->
<div class="affiliate-disclosure">
  <p>※本記事には広告・プロモーションが含まれます。記事内のリンクから商品を購入すると、当サイトに報酬が入ることがあります。</p>
</div>
<!-- /wp:html -->

<!-- wp:html -->
<section class="intro-section">
${content.intro}
</section>
<!-- /wp:html -->

<!-- wp:html -->
${comparisonTable}
<!-- /wp:html -->

<!-- wp:html -->
<section class="product-sections">
${productSections}
</section>
<!-- /wp:html -->

<!-- wp:html -->
<section class="conclusion-section">
<h2>まとめ</h2>
${content.conclusion}
</section>
<!-- /wp:html -->`;
}
