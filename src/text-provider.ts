// ============================================================
// Text generation provider factory
// ============================================================

function generateArticleContent(products: Product[], keyword: string, config: SystemConfig): GeneratedContent {
  switch (config.aiProvider) {
    case 'gemini':
      return generateContentWithGemini(products, keyword, config);
    case 'openai':
    default:
      return generateContentWithOpenAI(products, keyword, config);
  }
}
