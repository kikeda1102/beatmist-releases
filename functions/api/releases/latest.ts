import { logGitHubRequestFailure } from "../../lib/logGitHubError";
import { fetchLatestRelease } from "../../lib/latestRelease";

const LOG_TAG = "Releases/latest";

interface Env {
  GITHUB_TOKEN: string;
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const data = await fetchLatestRelease(env.GITHUB_TOKEN, LOG_TAG);
    if (!data) {
      return Response.json(
        { error: "Failed to fetch latest release from GitHub" },
        { status: 502 },
      );
    }

    const assets = data.assets
      .filter((a) => a.name.endsWith(".dmg") || a.name.endsWith(".exe"))
      .map((a) => ({
        name: a.name,
        browser_download_url: a.browser_download_url,
      }));

    return new Response(
      JSON.stringify({ tag_name: data.tag_name, assets }),
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, s-maxage=300",
        },
      },
    );
  } catch (err) {
    logGitHubRequestFailure(LOG_TAG, err);
    return Response.json(
      { error: "Failed to fetch latest release from GitHub" },
      { status: 502 },
    );
  }
};
