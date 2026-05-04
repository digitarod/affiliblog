// ============================================================
// GitHub Contents API client
// ============================================================

const GITHUB_API_BASE = 'https://api.github.com';

function githubHeaders(config: SystemConfig): Record<string, string> {
  return {
    Authorization: `token ${config.githubToken}`,
    Accept: 'application/vnd.github.v3+json',
    'Content-Type': 'application/json',
    'User-Agent': 'AffiliblogGAS/1.0',
  };
}

function getGithubFileSha(path: string, config: SystemConfig): string | null {
  const url = `${GITHUB_API_BASE}/repos/${config.githubRepoOwner}/${config.githubRepoName}/contents/${path}?ref=${config.githubBranch}`;
  const res = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: githubHeaders(config),
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() === 404) return null;
  if (res.getResponseCode() !== 200) {
    throw new Error(`GitHub GET ${path} failed: ${res.getResponseCode()}`);
  }
  const json = JSON.parse(res.getContentText());
  return json.sha as string;
}

function pushTextFileToGitHub(path: string, content: string, commitMessage: string, config: SystemConfig): string {
  const b64 = Utilities.base64Encode(Utilities.newBlob(content, 'text/plain', 'f').getBytes());
  return pushBase64ToGitHub(path, b64, commitMessage, config);
}

function pushBlobToGitHub(path: string, blob: GoogleAppsScript.Base.Blob, commitMessage: string, config: SystemConfig): string {
  const b64 = blobToBase64(blob);
  return pushBase64ToGitHub(path, b64, commitMessage, config);
}

function pushBase64ToGitHub(path: string, b64Content: string, commitMessage: string, config: SystemConfig): string {
  const url = `${GITHUB_API_BASE}/repos/${config.githubRepoOwner}/${config.githubRepoName}/contents/${path}`;
  const sha = getGithubFileSha(path, config);

  const body: Record<string, string> = {
    message: commitMessage,
    content: b64Content,
    branch: config.githubBranch,
  };
  if (sha) body.sha = sha;

  const res = fetchWithRetry(url, {
    method: 'put',
    headers: githubHeaders(config),
    payload: JSON.stringify(body),
  });

  const json = JSON.parse(res.getContentText());
  return json.commit.sha as string;
}

function getGithubFileContent(path: string, config: SystemConfig): string | null {
  const url = `${GITHUB_API_BASE}/repos/${config.githubRepoOwner}/${config.githubRepoName}/contents/${path}?ref=${config.githubBranch}`;
  const res = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: githubHeaders(config),
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() === 404) return null;
  if (res.getResponseCode() !== 200) return null;
  const json = JSON.parse(res.getContentText());
  const bytes = Utilities.base64Decode(json.content.replace(/\n/g, ''));
  return Utilities.newBlob(bytes).getDataAsString('UTF-8');
}
