// ============================================================
// Affiliate provider factory
// ============================================================

function searchProducts(keyword: string, count: number, config: SystemConfig): Product[] {
  switch (config.affiliateProvider) {
    case 'amazon':
      return searchAmazonProducts(keyword, count, config);
    case 'temu':
      return searchTemuProducts(keyword, count, config);
    case 'rakuten':
    default:
      return searchRakutenProducts(keyword, count, config);
  }
}
