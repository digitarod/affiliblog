// ============================================================
// Google Gemini text generation + Gemini Flash image generation
// ============================================================

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

function generateContentWithGemini(products: Product[], keyword: string, config: SystemConfig): GeneratedContent {
  const productList = products.map((p, i) => `
商品${i + 1}:
- 名前: ${p.itemName}
- 価格: ¥${p.itemPrice.toLocaleString()}
- ショップ: ${p.shopName}
- 評価: ${p.reviewAverage}点（${p.reviewCount}件）
- 説明: ${p.itemCaption.substring(0, 300)}
- アフィリエイトURL: ${p.affiliateUrl}
- 画像URL: ${p.imageUrl}`).join('\n');

  const prompt = `あなたは日本のアフィリエイトブログの専門ライターです。SEOに強い「${keyword}おすすめ${products.length}選まとめ記事」を書いてください。

商品情報:
${productList}

以下のJSON形式のみで回答してください（マークダウンのコードブロックなしで、純粋なJSONのみ）：
{
  "title": "SEOを意識したタイトル（例: 「${keyword} おすすめ${products.length}選！${getCurrentYear()}年版【徹底比較】」）",
  "h1": "H1タグ用の見出し",
  "metaDescription": "120文字以内のmeta description",
  "intro": "<p>タグを使った導入文のHTML（200〜300文字）",
  "productSections": [
    {
      "rank": 1,
      "heading": "第1位：商品名",
      "body": "<p>タグを使った商品の詳細説明HTML（300〜400文字）",
      "pros": ["メリット1", "メリット2", "メリット3"],
      "cons": ["デメリット1", "デメリット2"],
      "price": "¥X,XXX（税込）",
      "affiliateUrl": "楽天のアフィリエイトURL",
      "imageUrl": "商品画像URL",
      "itemName": "商品名",
      "source": "rakuten"
    }
  ],
  "conclusion": "<p>タグを使ったまとめ文のHTML（200〜300文字）",
  "imagePrompt": "アイキャッチ画像生成用の英語プロンプト（${keyword}に関連するイメージ）",
  "tags": ["タグ1", "タグ2", "タグ3", "タグ4", "タグ5"]
}`;

  const url = `${GEMINI_BASE_URL}/${config.geminiModel}:generateContent?key=${config.geminiApiKey}`;
  const body = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
  });

  const res = fetchWithRetry(url, {
    method: 'post',
    headers: { 'Content-Type': 'application/json' },
    payload: body,
  });

  const json = JSON.parse(res.getContentText());
  const text = json.candidates[0].content.parts[0].text as string;
  const jsonStr = extractJsonFromText(text);

  let content: GeneratedContent;
  try {
    content = JSON.parse(jsonStr);
  } catch (e) {
    // Retry once with explicit instruction
    throw new Error(`Failed to parse Gemini JSON response: ${e}\nRaw: ${text.substring(0, 200)}`);
  }
  return content;
}

function generateImageWithGeminiFlash(prompt: string, config: SystemConfig): GoogleAppsScript.Base.Blob {
  const url = `${GEMINI_BASE_URL}/${config.geminiImageModel}:generateContent?key=${config.geminiApiKey}`;
  const body = JSON.stringify({
    contents: [{
      parts: [{ text: `Create a high-quality blog eye-catch image: ${prompt}` }]
    }],
    generationConfig: {
      responseModalities: ['IMAGE'],
    },
  });

  const res = fetchWithRetry(url, {
    method: 'post',
    headers: { 'Content-Type': 'application/json' },
    payload: body,
  });

  const json = JSON.parse(res.getContentText());
  const parts = json.candidates[0].content.parts;
  const imagePart = parts.find((p: { inlineData?: { data: string; mimeType: string } }) => p.inlineData);
  if (!imagePart) throw new Error('Gemini image generation returned no image data');

  const bytes = Utilities.base64Decode(imagePart.inlineData.data);
  const mimeType = imagePart.inlineData.mimeType || 'image/png';
  return Utilities.newBlob(bytes, mimeType, 'eyecatch.png');
}
