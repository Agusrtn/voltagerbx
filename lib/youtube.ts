export type YouTubeVideo = {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnail: string;
  channelTitle: string;
};

type ApiResponse = {
  items?: Array<{
    snippet?: {
      title?: string;
      description?: string;
      publishedAt?: string;
      channelTitle?: string;
      thumbnails?: Record<string, { url?: string }>;
      resourceId?: { videoId?: string };
    };
    contentDetails?: { videoId?: string; videoPublishedAt?: string };
  }>;
  error?: { message?: string };
};

const API = "https://www.googleapis.com/youtube/v3";
const HANDLE = process.env.YOUTUBE_CHANNEL_HANDLE || "@voltagerbx";

export async function getVoltageVideos(): Promise<YouTubeVideo[]> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return [];

  const channelUrl = new URL(`${API}/channels`);
  channelUrl.search = new URLSearchParams({
    part: "contentDetails,snippet",
    forHandle: HANDLE.replace(/^@/, ""),
    key,
  }).toString();
  const channelResponse = await fetch(channelUrl, { next: { revalidate: 1800 } });
  if (!channelResponse.ok) throw new Error("No se pudo consultar el canal de YouTube.");
  const channelData = (await channelResponse.json()) as { items?: Array<{ contentDetails?: { relatedPlaylists?: { uploads?: string } } }> };
  const uploadsId = channelData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsId) return [];

  const videosUrl = new URL(`${API}/playlistItems`);
  videosUrl.search = new URLSearchParams({
    part: "snippet,contentDetails",
    playlistId: uploadsId,
    maxResults: "50",
    key,
  }).toString();
  const videosResponse = await fetch(videosUrl, { next: { revalidate: 1800 } });
  if (!videosResponse.ok) throw new Error("No se pudieron cargar los vídeos de VOLTAGE.");
  const data = (await videosResponse.json()) as ApiResponse;

  return (data.items || []).flatMap((item) => {
    const snippet = item.snippet;
    const id = item.contentDetails?.videoId || snippet?.resourceId?.videoId;
    if (!id || !snippet) return [];
    const thumbnails = snippet.thumbnails || {};
    const thumbnail = thumbnails.maxres?.url || thumbnails.high?.url || thumbnails.medium?.url || thumbnails.default?.url;
    return [{
      id,
      title: snippet.title || "Vídeo de VOLTAGE",
      description: snippet.description || "",
      publishedAt: item.contentDetails?.videoPublishedAt || snippet.publishedAt || "",
      thumbnail: thumbnail || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      channelTitle: snippet.channelTitle || "VOLTAGE",
    }];
  });
}
