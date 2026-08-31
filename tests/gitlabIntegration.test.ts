import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchGitLabProject, validateGitLabConfig } from '../src/plugins/gitlab/gitlabIntegration.js';

test('GitLab authentication/configuration failure is handled', () => {
  assert.throws(
    () => validateGitLabConfig({ host: 'gitlab.com' }),
    /GitLab token is required/,
  );
});

test('GitLab repository not found is handled', async () => {
  const fetchImpl = async () => new Response('not found', { status: 404 });

  await assert.rejects(
    () => fetchGitLabProject({ host: 'gitlab.com', token: 'redacted' }, 'group/missing', fetchImpl),
    /GitLab project was not found/,
  );
});

test('GitLab authentication failure is handled without exposing token', async () => {
  const fetchImpl = async () => new Response('unauthorized', { status: 401 });

  await assert.rejects(
    () => fetchGitLabProject({ host: 'gitlab.com', token: 'super-secret-token' }, 'group/app', fetchImpl),
    error => error instanceof Error && error.message === 'GitLab authentication failed',
  );
});

test('GitLab project retrieval returns repository information', async () => {
  const fetchImpl = async () =>
    Response.json({
      id: 123,
      name: 'demo-service',
      path_with_namespace: 'platform/demo-service',
      web_url: 'https://gitlab.com/platform/demo-service',
      default_branch: 'main',
    });

  const project = await fetchGitLabProject(
    { host: 'gitlab.com', token: 'redacted' },
    'platform/demo-service',
    fetchImpl,
  );

  assert.equal(project.web_url, 'https://gitlab.com/platform/demo-service');
});
