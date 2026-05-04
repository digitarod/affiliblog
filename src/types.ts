// ============================================================
// Shared types for the affiliate blog automation system
// All declarations are global (no import/export for GAS compatibility)
// ============================================================

interface SystemConfig {
  // Affiliate provider
  affiliateProvider: 'rakuten' | 'amazon' | 'temu';
  rakutenAppId: string;
  rakutenAffiliateId: string;
  amazonAccessKey: string;
  amazonSecretKey: string;
  amazonAssociateTag: string;

  // Text AI provider
  aiProvider: 'openai' | 'gemini';
  openaiApiKey: string;
  chatgptModel: string;
  geminiApiKey: string;
  geminiModel: string;

  // Image AI provider
  imageProvider: 'dall-e' | 'gemini' | 'imagen' | 'fal';
  dallEModel: string;
  geminiImageModel: string;
  gcpProjectId: string;
  falApiKey: string;
  falModel: string;

  // GitHub
  githubToken: string;
  githubRepoOwner: string;
  githubRepoName: string;
  githubBranch: string;

  // WordPress
  wpSiteUrl: string;
  wpUsername: string;
  wpAppPassword: string;
  wpPostStatus: 'draft' | 'publish';
  wpCategoryId: number;

  // SNS
  xApiKey: string;
  xApiSecret: string;
  xAccessToken: string;
  xAccessTokenSecret: string;
  threadsAccessToken: string;
  threadsUserId: string;
  snsHashtags: string;

  // General
  logSpreadsheetId: string;
  keywordSpreadsheetId: string;
  productsPerArticle: number;
  keywordsPerRun: number;
  triggerInterval: 'daily' | 'weekly';
  siteTitle: string;
  siteUrl: string;
}

interface KeywordConfig {
  keyword: string;
  genreId: string;
  rowIndex: number;
}

// Generic product type shared across affiliate providers
interface Product {
  itemName: string;
  itemPrice: number;
  itemCaption: string;
  affiliateUrl: string;
  imageUrl: string;
  shopName: string;
  reviewAverage: number;
  reviewCount: number;
  source: 'rakuten' | 'amazon' | 'temu';
}

// Abstract interface for product search providers
interface ProductProvider {
  searchProducts(keyword: string, count: number): Product[];
}

interface ProductSection {
  rank: number;
  heading: string;
  body: string;
  pros: string[];
  cons: string[];
  price: string;
  affiliateUrl: string;
  imageUrl: string;
  itemName: string;
  source: 'rakuten' | 'amazon' | 'temu';
}

interface GeneratedContent {
  title: string;
  metaDescription: string;
  intro: string;
  productSections: ProductSection[];
  conclusion: string;
  imagePrompt: string;
  tags: string[];
  h1: string;
}

// Abstract interface for text generation providers
interface TextProvider {
  generateContent(products: Product[], keyword: string): GeneratedContent;
}

// Abstract interface for image generation providers
interface ImageProvider {
  generateImage(prompt: string): GoogleAppsScript.Base.Blob;
}

interface RunResult {
  success: boolean;
  keyword: string;
  articlePath: string;
  wpPostId: number;
  wpPostUrl: string;
  githubCommitSha: string;
  errorMessage: string;
  durationMs: number;
  aiProvider: string;
  imageProvider: string;
  timestamp: string;
}

interface WordPressPost {
  id: number;
  link: string;
  status: string;
  title: { rendered: string };
}

interface WordPressMedia {
  id: number;
  source_url: string;
}
