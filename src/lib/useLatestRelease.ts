import { useState, useEffect, useCallback } from "react";
import { download } from "../data/content";

const MAX_RETRIES = 2;
const RETRY_DELAYS = [500, 1500];
const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const RELEASES_PAGE_URL = `https://github.com/${download.githubRepo}/releases/latest`;

interface GitHubAsset {
  name: string;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name?: string;
  assets?: GitHubAsset[];
}

export function useLatestRelease() {
  const [assets, setAssets] = useState<{
    mac: string | null;
    win: string | null;
  }>({ mac: null, win: null });
  const [version, setVersion] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    setError(false);
    setLoading(true);

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        if (attempt > 0) {
          await wait(RETRY_DELAYS[attempt - 1]);
        }
        const res = await fetch("/api/releases/latest");
        if (!res.ok) throw new Error(`Failed to fetch releases: ${res.status}`);
        const data: GitHubRelease = await res.json();
        const macAsset = data.assets?.find((a) => a.name.endsWith(".dmg"));
        const winAsset = data.assets?.find((a) => a.name.endsWith(".exe"));
        setAssets({
          mac: macAsset?.browser_download_url ?? null,
          win: winAsset?.browser_download_url ?? null,
        });
        setVersion(data.tag_name ?? null);
        setLoading(false);
        return;
      } catch (err) {
        console.error("[Download] release fetch failed", { attempt, error: err });
        if (attempt === MAX_RETRIES) {
          setError(true);
          setLoading(false);
        }
      }
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { assets, version, loading, error, reload };
}
