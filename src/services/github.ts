'use server';

import { z } from 'zod';

const GithubProfileSchema = z.object({
  login: z.string(),
  id: z.number(),
  node_id: z.string(),
  avatar_url: z.string().url(),
  gravatar_id: z.string().nullable(),
  url: z.string().url(),
  html_url: z.string().url(),
  followers_url: z.string().url(),
  following_url: z.string().url(),
  gists_url: z.string().url(),
  starred_url: z.string().url(),
  subscriptions_url: z.string().url(),
  organizations_url: z.string().url(),
  repos_url: z.string().url(),
  events_url: z.string().url(),
  received_events_url: z.string().url(),
  type: z.string(),
  site_admin: z.boolean(),
  name: z.string().nullable(),
  company: z.string().nullable(),
  blog: z.string().nullable(),
  location: z.string().nullable(),
  email: z.string().nullable(),
  hireable: z.boolean().nullable(),
  bio: z.string().nullable(),
  twitter_username: z.string().nullable(),
  public_repos: z.number(),
  public_gists: z.number(),
  followers: z.number(),
  following: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type GithubProfile = z.infer<typeof GithubProfileSchema>;

export const GithubRepoSchema = z.array(
  z.object({
    id: z.number(),
    name: z.string(),
    full_name: z.string(),
    private: z.boolean(),
    html_url: z.string().url(),
    description: z.string().nullable(),
    fork: z.boolean(),
    url: z.string().url(),
    created_at: z.string(),
    updated_at: z.string(),
    pushed_at: z.string(),
    homepage: z.string().nullable(),
    stargazers_count: z.number(),
    watchers_count: z.number(),
    language: z.string().nullable(),
    forks_count: z.number(),
    open_issues_count: z.number(),
    license: z.object({
        key: z.string(),
        name: z.string(),
        spdx_id: z.string(),
        url: z.string().nullable(),
        node_id: z.string(),
      }).nullable(),
    topics: z.array(z.string()),
  })
);
export type GithubRepo = z.infer<typeof GithubRepoSchema>;


export async function getGithubProfile(username: string): Promise<GithubProfile> {
  const response = await fetch(`https://api.github.com/users/${username}`, {
    headers: {
      'User-Agent': 'GitLook-App',
      'Accept': 'application/vnd.github.v3+json',
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`GitHub user "${username}" not found.`);
    }
    throw new Error(`Failed to fetch GitHub profile for "${username}": ${response.status} ${response.statusText}.`);
  }

  const data = await response.json();
  const parsed = GithubProfileSchema.safeParse(data);

  if (!parsed.success) {
      console.error('Failed to parse GitHub profile data:', parsed.error.flatten());
      throw new Error('Received invalid data format from GitHub API.');
  }

  return parsed.data;
}

export async function getGithubRepos(username: string): Promise<GithubRepo> {
  const response = await fetch(`https://api.github.com/users/${username}/repos?sort=pushed&per_page=20`, {
    headers: {
      'User-Agent': 'GitLook-App',
      'Accept': 'application/vnd.github.v3+json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch GitHub repositories for "${username}": ${response.status} ${response.statusText}.`);
  }

  const data = await response.json();
  const parsed = GithubRepoSchema.safeParse(data);

  if (!parsed.success) {
      console.error('Failed to parse GitHub repo data:', parsed.error.flatten());
      throw new Error('Received invalid data format from GitHub API for repositories.');
  }

  return parsed.data;
}
