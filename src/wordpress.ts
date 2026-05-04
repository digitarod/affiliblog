// ============================================================
// WordPress REST API client
// ============================================================

function wpAuthHeader(config: SystemConfig): string {
  const credentials = `${config.wpUsername}:${config.wpAppPassword}`;
  return `Basic ${Utilities.base64Encode(credentials)}`;
}

function wpHeaders(config: SystemConfig): Record<string, string> {
  return {
    Authorization: wpAuthHeader(config),
    'Content-Type': 'application/json',
  };
}

function uploadImageToWordPress(
  imageBlob: GoogleAppsScript.Base.Blob,
  filename: string,
  altText: string,
  config: SystemConfig
): WordPressMedia {
  const url = `${config.wpSiteUrl}/wp-json/wp/v2/media`;

  const res = fetchWithRetry(url, {
    method: 'post',
    headers: {
      Authorization: wpAuthHeader(config),
      'Content-Type': imageBlob.getContentType() || 'image/png',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
    payload: imageBlob.getBytes(),
  });

  const media = JSON.parse(res.getContentText()) as WordPressMedia;

  // Update alt text
  if (altText && media.id) {
    UrlFetchApp.fetch(`${config.wpSiteUrl}/wp-json/wp/v2/media/${media.id}`, {
      method: 'post',
      headers: wpHeaders(config),
      payload: JSON.stringify({ alt_text: altText }),
      muteHttpExceptions: true,
    });
  }

  return media;
}

function ensureWordPressTag(tagName: string, config: SystemConfig, cache: Record<string, number>): number {
  if (cache[tagName]) return cache[tagName];

  // Search for existing tag
  const searchRes = UrlFetchApp.fetch(
    `${config.wpSiteUrl}/wp-json/wp/v2/tags?search=${encodeURIComponent(tagName)}&per_page=1`,
    { method: 'get', headers: wpHeaders(config), muteHttpExceptions: true }
  );

  if (searchRes.getResponseCode() === 200) {
    const tags = JSON.parse(searchRes.getContentText()) as Array<{ id: number; name: string }>;
    if (tags.length > 0 && tags[0].name === tagName) {
      cache[tagName] = tags[0].id;
      return tags[0].id;
    }
  }

  // Create new tag
  const createRes = fetchWithRetry(`${config.wpSiteUrl}/wp-json/wp/v2/tags`, {
    method: 'post',
    headers: wpHeaders(config),
    payload: JSON.stringify({ name: tagName }),
  });
  const newTag = JSON.parse(createRes.getContentText()) as { id: number };
  cache[tagName] = newTag.id;
  return newTag.id;
}

function createWordPressPost(
  content: GeneratedContent,
  wpContent: string,
  featuredMediaId: number,
  config: SystemConfig
): WordPressPost {
  const tagCache: Record<string, number> = {};
  const tagIds = content.tags.map(tag => ensureWordPressTag(tag, config, tagCache));

  const postBody = {
    title: content.title,
    content: wpContent,
    excerpt: content.metaDescription,
    status: config.wpPostStatus,
    featured_media: featuredMediaId || 0,
    tags: tagIds,
    categories: config.wpCategoryId ? [config.wpCategoryId] : [],
    meta: {},
  };

  const res = fetchWithRetry(`${config.wpSiteUrl}/wp-json/wp/v2/posts`, {
    method: 'post',
    headers: wpHeaders(config),
    payload: JSON.stringify(postBody),
  });

  return JSON.parse(res.getContentText()) as WordPressPost;
}

function postToWordPress(
  content: GeneratedContent,
  products: Product[],
  imageBlob: GoogleAppsScript.Base.Blob | null,
  slug: string,
  config: SystemConfig
): WordPressPost {
  if (!config.wpSiteUrl || !config.wpUsername || !config.wpAppPassword) {
    throw new Error('WordPress credentials are not configured');
  }

  // Upload eyecatch image
  let featuredMediaId = 0;
  if (imageBlob) {
    try {
      const media = uploadImageToWordPress(
        imageBlob,
        `${slug}-eyecatch.png`,
        content.title,
        config
      );
      featuredMediaId = media.id;
    } catch (e) {
      Logger.log(`Warning: Failed to upload WordPress featured image: ${e}`);
    }
  }

  // Build WP-formatted content
  const wpContent = buildWordPressContent(content, products);

  return createWordPressPost(content, wpContent, featuredMediaId, config);
}
