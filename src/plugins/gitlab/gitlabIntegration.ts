export interface GitLabIntegrationConfig {
  host: string;
  token?: string;
}

export interface GitLabProject {
  id: number;
  name: string;
  path_with_namespace: string;
  web_url: string;
  default_branch?: string;
}

export class GitLabIntegrationError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
  ) {
    super(message);
    this.name = 'GitLabIntegrationError';
  }
}

export function validateGitLabConfig(config: GitLabIntegrationConfig): void {
  if (!config.host) {
    throw new GitLabIntegrationError('GitLab host is required', 400);
  }

  if (!config.token) {
    throw new GitLabIntegrationError('GitLab token is required through secure environment configuration', 401);
  }
}

export async function fetchGitLabProject(
  config: GitLabIntegrationConfig,
  projectPath: string,
  fetchImpl: typeof fetch = fetch,
): Promise<GitLabProject> {
  validateGitLabConfig(config);

  const encodedPath = encodeURIComponent(projectPath);
  const response = await fetchImpl(`https://${config.host}/api/v4/projects/${encodedPath}`, {
    headers: {
      Authorization: `Bearer ${config.token}`,
    },
  });

  if (response.status === 401 || response.status === 403) {
    throw new GitLabIntegrationError('GitLab authentication failed', 401);
  }

  if (response.status === 404) {
    throw new GitLabIntegrationError('GitLab project was not found', 404);
  }

  if (!response.ok) {
    throw new GitLabIntegrationError('GitLab project retrieval failed', response.status);
  }

  return response.json() as Promise<GitLabProject>;
}
