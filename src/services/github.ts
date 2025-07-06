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
