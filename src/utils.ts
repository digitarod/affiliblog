// ============================================================
// Shared utility functions
// ============================================================

function fetchWithRetry(
  url: string,
  options: GoogleAppsScript.URL_Fetch.URLFetchRequestOptions,
  maxRetries: number = 3
): GoogleAppsScript.URL_Fetch.HTTPResponse {
  const opts = { ...options, muteHttpExceptions: true };
  for (let i = 0; i < maxRetries; i++) {
    const res = UrlFetchApp.fetch(url, opts);
    const code = res.getResponseCode();
    if (code >= 200 && code < 300) return res;
    if ((code === 429 || code >= 500) && i < maxRetries - 1) {
      Utilities.sleep(Math.pow(2, i) * 1000);
      continue;
    }
    throw new Error(`HTTP ${code}: ${res.getContentText().substring(0, 300)}`);
  }
  throw new Error('Max retries exceeded');
}

function generateSlug(keyword: string): string {
  const date = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyyMMdd');
  const hash = Utilities.computeDigest(
    Utilities.DigestAlgorithm.MD5,
    keyword
  ).slice(0, 6).map((b: number) => (b & 0xff).toString(16).padStart(2, '0')).join('');
  return `${date}-${hash}`;
}

function blobToBase64(blob: GoogleAppsScript.Base.Blob): string {
  return Utilities.base64Encode(blob.getBytes());
}

function buildSnsText(title: string, url: string, hashtags: string): string {
  const base = `【新着記事】${title}\n${url}`;
  const tags = hashtags ? `\n${hashtags}` : '';
  const full = base + tags;
  // X limit: 280 chars (URL counts as 23)
  if (full.length > 280) {
    const maxTitle = 280 - 23 - 20 - (tags.length);
    return `【新着記事】${title.substring(0, maxTitle)}…\n${url}${tags}`;
  }
  return full;
}

function getCurrentYear(): string {
  return Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy');
}

function formatPrice(price: number): string {
  return `¥${price.toLocaleString()}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function extractJsonFromText(text: string): string {
  // Handle markdown code blocks from Gemini
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) return codeBlockMatch[1].trim();
  // Find first { ... } block
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end !== -1) return text.substring(start, end + 1);
  return text;
}
