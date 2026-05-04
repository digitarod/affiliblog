// ============================================================
// Fal.ai image generation (FLUX and other models)
// ============================================================

function generateImageWithFal(prompt: string, config: SystemConfig): GoogleAppsScript.Base.Blob {
  if (!config.falApiKey) throw new Error('FAL_API_KEY is required for fal.ai');

  const url = `https://fal.run/${config.falModel}`;
  const body = JSON.stringify({
    prompt: prompt,
    image_size: 'landscape_16_9',
    num_images: 1,
  });

  const res = fetchWithRetry(url, {
    method: 'post',
    headers: {
      Authorization: `Key ${config.falApiKey}`,
      'Content-Type': 'application/json',
    },
    payload: body,
  });

  const json = JSON.parse(res.getContentText());
  const imageUrl = json.images[0].url as string;

  // Download the image
  const imageRes = fetchWithRetry(imageUrl, { method: 'get' });
  return imageRes.getBlob();
}
