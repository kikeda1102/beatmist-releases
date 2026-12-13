import { getTweet } from "react-tweet/api";
import { mkdirSync, writeFileSync } from "fs";
import { resolve } from "path";
import { userVoices } from "../src/data/content";

const TWEET_IDS = userVoices.map((v) => v.id);

const AVATAR_DIR = resolve(import.meta.dirname, "../public/images/avatars");
const AVATAR_PUBLIC_PATH = "/images/avatars";

// X の画像 URL はアイコンを変えられると 404 になるため、取得時に手元へ保存して、その画像を表示する
const saveAvatar = async (screenName: string, imageUrl: string): Promise<string> => {
  const res = await fetch(imageUrl.replace("_normal.", "_400x400."));
  if (!res.ok) {
    throw new Error(`Failed to download avatar of @${screenName}: ${res.status}`);
  }
  mkdirSync(AVATAR_DIR, { recursive: true });
  writeFileSync(`${AVATAR_DIR}/${screenName}.jpg`, Buffer.from(await res.arrayBuffer()));
  return `${AVATAR_PUBLIC_PATH}/${screenName}.jpg`;
};

interface CachedQuotedTweet {
  id_str: string;
  text: string;
  user: {
    name: string;
    screen_name: string;
    profile_image_url_https: string;
  };
  video?: {
    poster: string;
    variants: { type: string; src: string; bitrate?: number }[];
    aspectRatio: [number, number];
  };
  photos?: { url: string; width: number; height: number }[];
}

interface CachedTweet {
  id_str: string;
  text: string;
  created_at: string;
  formatted_date: string;
  favorite_count: number;
  conversation_count: number;
  user: {
    name: string;
    screen_name: string;
    profile_image_url_https: string;
    is_blue_verified: boolean;
  };
  video?: {
    poster: string;
    variants: { type: string; src: string; bitrate?: number }[];
    aspectRatio: [number, number];
  };
  photos?: { url: string; width: number; height: number }[];
  quoted_tweet?: CachedQuotedTweet;
}

async function main() {
  const tweets: CachedTweet[] = [];

  for (const id of TWEET_IDS) {
    const tweet = await getTweet(id);
    if (!tweet) {
      console.warn(`Tweet ${id} not found, skipping`);
      continue;
    }

    const d = new Date(tweet.created_at);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const h = d.getHours() % 12 || 12;
    const min = d.getMinutes().toString().padStart(2, "0");
    const ampm = d.getHours() >= 12 ? "PM" : "AM";
    const formattedDate = `${h}:${min} ${ampm} · ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;

    const cached: CachedTweet = {
      id_str: tweet.id_str,
      text: tweet.text,
      created_at: tweet.created_at,
      formatted_date: formattedDate,
      favorite_count: tweet.favorite_count,
      conversation_count: tweet.conversation_count,
      user: {
        name: tweet.user.name,
        screen_name: tweet.user.screen_name,
        profile_image_url_https: await saveAvatar(
          tweet.user.screen_name,
          tweet.user.profile_image_url_https,
        ),
        is_blue_verified: tweet.user.is_blue_verified,
      },
    };

    if (tweet.video) {
      cached.video = {
        poster: tweet.video.poster,
        variants: tweet.video.variants.map((v) => ({
          type: v.type,
          src: v.src,
          ...("bitrate" in v ? { bitrate: v.bitrate } : {}),
        })),
        aspectRatio: tweet.video.aspectRatio,
      };
    }

    if (tweet.photos && tweet.photos.length > 0) {
      cached.photos = tweet.photos.map((p) => ({
        url: p.url,
        width: p.width,
        height: p.height,
      }));
    }

    if (tweet.quoted_tweet) {
      const qt = tweet.quoted_tweet;
      cached.quoted_tweet = {
        id_str: qt.id_str,
        text: qt.text,
        user: {
          name: qt.user.name,
          screen_name: qt.user.screen_name,
          profile_image_url_https: await saveAvatar(
            qt.user.screen_name,
            qt.user.profile_image_url_https,
          ),
        },
      };

      if (qt.video) {
        cached.quoted_tweet.video = {
          poster: qt.video.poster,
          variants: qt.video.variants.map((v) => ({
            type: v.type,
            src: v.src,
            ...("bitrate" in v ? { bitrate: v.bitrate } : {}),
          })),
          aspectRatio: qt.video.aspectRatio,
        };
      }

      if (qt.photos && qt.photos.length > 0) {
        cached.quoted_tweet.photos = qt.photos.map((p) => ({
          url: p.url,
          width: p.width,
          height: p.height,
        }));
      }
    }

    tweets.push(cached);
    console.log(`Fetched: @${tweet.user.screen_name} - ${tweet.text.substring(0, 40)}...`);
  }

  const outPath = resolve(import.meta.dirname, "../src/data/tweets.json");
  writeFileSync(outPath, JSON.stringify(tweets, null, 2), "utf-8");
  console.log(`\nSaved ${tweets.length} tweets to ${outPath}`);
}

main().catch((err) => {
  console.error("Failed to fetch tweets:", err);
  process.exit(1);
});
