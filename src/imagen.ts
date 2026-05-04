// ============================================================
// Google Imagen (Vertex AI) image generation
// ============================================================

function generateImageWithImagen(prompt: string, config: SystemConfig): GoogleAppsScript.Base.Blob {
  if (!config.gcpProjectId) throw new Error('GCP_PROJECT_ID is required for Imagen');

  const url = `https://us-central1-aiplatform.googleapis.com/v1/projects/${config.gcpProjectId}/locations/us-central1/publishers/google/models/imagen-3.0-generate-001:predict`;
  const token = ScriptApp.getOAuthToken();

  const body = JSON.stringify({
    instances: [{ prompt: `High quality blog header image: ${prompt}` }],
    parameters: {
      sampleCount: 1,
      aspectRatio: '16:9',
    },
  });

  const res = fetchWithRetry(url, {
    method: 'post',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    payload: body,
  });

  const json = JSON.parse(res.getContentText());
  const b64 = json.predictions[0].bytesBase64Encoded as string;
  const bytes = Utilities.base64Decode(b64);
  return Utilities.newBlob(bytes, 'image/png', 'eyecatch.png');
}
