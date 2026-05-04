// ============================================================
// OpenAI ChatGPT text generation + DALL-E image generation
// ============================================================

const OPENAI_CHAT_URL = 'https://api.openai.com/v1/chat/completions';
const OPENAI_IMAGE_URL = 'https://api.openai.com/v1/images/generations';

function generateContentWithOpenAI(products: Product[], keyword: string, config: SystemConfig): GeneratedContent {
  const systemPrompt = `あなたは日本のアフィリエイトブログの専門ライターです。
SEOに強く、読者に価値を提供する「${keyword}おすすめ3選まとめ記事」を書く専門家です。
必ず指定のJSON形式で回答してください。HTMLタグを使ってリッチな本文を作成してください。`;

  const productList = products.map((p, i) => `
商品${i + 1}:
- 名前: ${p.itemName}
- 価格: ¥${p.itemPrice.toLocaleString()}
- ショップ: ${p.shopName}
- 評価: ${p.reviewAverage}点（${p.reviewCount}件）
- 説明: ${p.itemCaption.substring(0, 300)}
- アフィリエイトURL: ${p.affiliateUrl}
- 画像URL: ${p.imageUrl}`).join('\n');

  const userPrompt = `以下の${products.length}つの商品を使って、「${keyword}」に関するおすすめまとめ記事を書いてください。

${productList}

以下のJSON形式で回答してください（他のテキストは不要です）：
{
  "title": "SEOを意識したタイトル（例: 「${keyword} おすすめ${products.length}選！${getCurrentYear()}年版【徹底比較】」）",
  "h1": "H1タグ用の見出し（titleと同一でも可）",
  "metaDescription": "120文字以内のmeta description（キーワードを含める）",
  "intro": "<p>で始まる導入文のHTML（200〜300文字）。読者の悩みに共感し、この記事で解決できると伝える",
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
  "conclusion": "<p>タグを使ったまとめ文のHTML（200〜300文字）。どの商品がどんな人に向いているかをまとめる",
  "imagePrompt": "アイキャッチ画像のDALL-E用英語プロンプト（${keyword}に関連するイメージ、明るく魅力的な写真風）",
  "tags": ["タグ1", "タグ2", "タグ3", "タグ4", "タグ5"]
}`;

  const body = JSON.stringify({
    model: config.chatgptModel,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  });

  const res = fetchWithRetry(OPENAI_CHAT_URL, {
    method: 'post',
    headers: {
      Authorization: `Bearer ${config.openaiApiKey}`,
      'Content-Type': 'application/json',
    },
    payload: body,
  });

  const json = JSON.parse(res.getContentText());
  const content = JSON.parse(json.choices[0].message.content) as GeneratedContent;
  return content;
}

function generateImageWithDallE(prompt: string, config: SystemConfig): GoogleAppsScript.Base.Blob {
  const body = JSON.stringify({
    model: config.dallEModel,
    prompt: prompt,
    n: 1,
    size: '1792x1024',
    quality: 'standard',
    response_format: 'b64_json',
  });

  const res = fetchWithRetry(OPENAI_IMAGE_URL, {
    method: 'post',
    headers: {
      Authorization: `Bearer ${config.openaiApiKey}`,
      'Content-Type': 'application/json',
    },
    payload: body,
  });

  const json = JSON.parse(res.getContentText());
  const b64 = json.data[0].b64_json as string;
  const bytes = Utilities.base64Decode(b64);
  return Utilities.newBlob(bytes, 'image/png', 'eyecatch.png');
}
