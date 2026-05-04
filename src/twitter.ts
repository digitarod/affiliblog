// ============================================================
// X (Twitter) API v2 client with OAuth 1.0a
// ============================================================

const TWITTER_TWEET_URL = 'https://api.twitter.com/2/tweets';

function postTweet(text: string, config: SystemConfig): string {
  if (!config.xApiKey || !config.xApiSecret || !config.xAccessToken || !config.xAccessTokenSecret) {
    throw new Error('X API credentials are not configured');
  }

  const method = 'POST';
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = Utilities.base64Encode(
    Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, timestamp + Math.random().toString())
  ).replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);

  const oauthParams: Record<string, string> = {
    oauth_consumer_key: config.xApiKey,
    oauth_nonce: nonce,
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: timestamp,
    oauth_token: config.xAccessToken,
    oauth_version: '1.0',
  };

  // Build signature base string
  const allParams = { ...oauthParams };
  const sortedParams = Object.keys(allParams)
    .sort()
    .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(allParams[k])}`)
    .join('&');

  const signatureBase = [
    method,
    encodeURIComponent(TWITTER_TWEET_URL),
    encodeURIComponent(sortedParams),
  ].join('&');

  const signingKey = `${encodeURIComponent(config.xApiSecret)}&${encodeURIComponent(config.xAccessTokenSecret)}`;

  const signatureBytes = Utilities.computeHmacSha1Signature(signatureBase, signingKey);
  const signature = Utilities.base64Encode(signatureBytes);
  oauthParams.oauth_signature = signature;

  const authHeader = 'OAuth ' + Object.keys(oauthParams)
    .sort()
    .map(k => `${encodeURIComponent(k)}="${encodeURIComponent(oauthParams[k])}"`)
    .join(', ');

  const res = fetchWithRetry(TWITTER_TWEET_URL, {
    method: 'post',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    payload: JSON.stringify({ text }),
  });

  const json = JSON.parse(res.getContentText());
  return json.data.id as string;
}
