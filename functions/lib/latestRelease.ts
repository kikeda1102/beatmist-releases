import { logGitHubResponseError } from "./logGitHubError";

const GITHUB_REPO = "kikeda1102/beatmist-releases";

export const RELEASES_PAGE_URL = `https://github.com/${GITHUB_REPO}/releases/latest`;

export interface GitHubRelease {
  tag_name: string;
  assets: Array<{ name: string; browser_download_url: string }>;
}

/** 最新のリリースを返す。GitHub がエラーを返したときは null */
export const fetchLatestRelease = async (
  token: string,
  logTag: string,
): Promise<GitHubRelease | null> => {
  const res = await fetch(
    `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`,
    {
      headers: {
        "User-Agent": "BeatMist-Releases-API",
        Authorization: `token ${token}`,
      },
    },
  );

  if (!res.ok) {
    await logGitHubResponseError(logTag, res);
    return null;
  }
  return res.json();
};
