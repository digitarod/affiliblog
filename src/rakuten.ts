// ============================================================
// Rakuten Web Services API client
// ============================================================

const RAKUTEN_SEARCH_URL = 'https://app.rakuten.co.jp/services/api/IchibaItem/Search/20170706';

function searchRakutenProducts(keyword: string, count: number, config: SystemConfig): Product[] {
  if (!config.rakutenAppId) throw new Error('RAKUTEN_APP_ID is not set');

  const params: Record<string, string> = {
    applicationId: config.rakutenAppId,
    keyword: keyword,
    hits: String(count),
    sort: '-reviewAverage',
    imageFlag: '1',
    formatVersion: '2',
  };
  if (config.rakutenAffiliateId) {
    params.affiliateId = config.rakutenAffiliateId;
  }

  const qs = Object.keys(params)
    .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join('&');

  const res = fetchWithRetry(`${RAKUTEN_SEARCH_URL}?${qs}`, { method: 'get' });
  const json = JSON.parse(res.getContentText());

  if (!json.Items || json.Items.length === 0) {
    throw new Error(`No products found for keyword: ${keyword}`);
  }

  return json.Items.map((item: RakutenItemRaw): Product => {
    const imageUrl =
      item.mediumImageUrls && item.mediumImageUrls.length > 0
        ? item.mediumImageUrls[0].imageUrl
        : '';
    const affiliateUrl = item.affiliateUrl || item.itemUrl;

    return {
      itemName: item.itemName,
      itemPrice: item.itemPrice,
      itemCaption: (item.itemCaption || '').replace(/<[^>]*>/g, '').substring(0, 500),
      affiliateUrl,
      imageUrl,
      shopName: item.shopName,
      reviewAverage: item.reviewAverage || 0,
      reviewCount: item.reviewCount || 0,
      source: 'rakuten',
    };
  });
}

interface RakutenItemRaw {
  itemName: string;
  itemPrice: number;
  itemCaption: string;
  itemUrl: string;
  affiliateUrl: string;
  mediumImageUrls: Array<{ imageUrl: string }>;
  shopName: string;
  reviewAverage: number;
  reviewCount: number;
}
