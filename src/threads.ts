// ============================================================
// Threads API client (Meta)
// ============================================================

const THREADS_BASE_URL = 'https://graph.threads.net/v1.0';

function postToThreads(text: string, config: SystemConfig): string {
  if (!config.threadsAccessToken || !config.threadsUserId) {
    throw new Error('Threads API credentials are not configured');
  }

  // Step 1: Create media container
  const containerRes = fetchWithRetry(
    `${THREADS_BASE_URL}/${config.threadsUserId}/threads`,
    {
      method: 'post',
      headers: { 'Content-Type': 'application/json' },
      payload: JSON.stringify({
        media_type: 'TEXT',
        text: text,
        access_token: config.threadsAccessToken,
      }),
    }
  );

  const container = JSON.parse(containerRes.getContentText());
  const creationId = container.id as string;

  // Step 2: Wait for container to be ready
  Utilities.sleep(3000);

  // Step 3: Publish
  const publishRes = fetchWithRetry(
    `${THREADS_BASE_URL}/${config.threadsUserId}/threads_publish`,
    {
      method: 'post',
      headers: { 'Content-Type': 'application/json' },
      payload: JSON.stringify({
        creation_id: creationId,
        access_token: config.threadsAccessToken,
      }),
    }
  );

  const published = JSON.parse(publishRes.getContentText());
  return published.id as string;
}
