// ============================================================
// Image generation provider factory
// ============================================================

function generateEyecatchImage(prompt: string, config: SystemConfig): GoogleAppsScript.Base.Blob {
  switch (config.imageProvider) {
    case 'gemini':
      return generateImageWithGeminiFlash(prompt, config);
    case 'imagen':
      return generateImageWithImagen(prompt, config);
    case 'fal':
      return generateImageWithFal(prompt, config);
    case 'dall-e':
    default:
      return generateImageWithDallE(prompt, config);
  }
}
