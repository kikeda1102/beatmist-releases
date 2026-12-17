import { logGitHubRequestFailure } from "../lib/logGitHubError";
import { RELEASES_PAGE_URL, fetchLatestRelease } from "../lib/latestRelease";

const LOG_TAG = "Download";
const EXTENSIONS: Record<string, string> = { mac: ".dmg", windows: ".exe" };

interface Env {
  GITHUB_TOKEN: string;
}

// 配布ファイルの名前にはバージョンが入るので、メールのように後から開くリンクは、ここで最新版へ転送する
export const onRequestGet: PagesFunction<Env, "os"> = async ({ env, params }) => {
  const extension = EXTENSIONS[String(params.os)];
  if (!extension) return new Response("Not Found", { status: 404 });

  try {
    const release = await fetchLatestRelease(env.GITHUB_TOKEN, LOG_TAG);
    const asset = release?.assets.find((a) => a.name.endsWith(extension));
    return Response.redirect(asset?.browser_download_url ?? RELEASES_PAGE_URL, 302);
  } catch (err) {
    logGitHubRequestFailure(LOG_TAG, err);
    return Response.redirect(RELEASES_PAGE_URL, 302);
  }
};
