export interface VideoSource {
    type: "youtube" | "tiktok" | "vimeo" | "video_file";
    embedUrl?: string;
    fileUrl?: string;
    platformName: string;
    originalUrl: string;
}

/** Reconoce enlaces de YouTube, TikTok, Vimeo o archivos de video. */
export const parseVideoUrl = (rawUrl?: string): VideoSource | null => {
    if (!rawUrl) return null;
    const url = rawUrl.trim();
    if (!url) return null;

    try {
        // 1. YouTube (watch, embed, youtu.be, shorts)
        if (url.includes("youtube.com/watch")) {
            const v = new URL(url).searchParams.get("v");
            if (v) {
                return {
                    type: "youtube",
                    embedUrl: `https://www.youtube.com/embed/${v}?autoplay=1&mute=1&loop=1&playlist=${v}`,
                    platformName: "YouTube",
                    originalUrl: url,
                };
            }
        }
        if (url.includes("youtu.be/")) {
            const id = url.split("youtu.be/")[1]?.split("?")[0]?.split("/")[0];
            if (id) {
                return {
                    type: "youtube",
                    embedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}`,
                    platformName: "YouTube",
                    originalUrl: url,
                };
            }
        }
        if (url.includes("youtube.com/shorts/")) {
            const id = url.split("youtube.com/shorts/")[1]?.split("?")[0]?.split("/")[0];
            if (id) {
                return {
                    type: "youtube",
                    embedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}`,
                    platformName: "YouTube Shorts",
                    originalUrl: url,
                };
            }
        }
        if (url.includes("youtube.com/embed/")) {
            return {
                type: "youtube",
                embedUrl: url,
                platformName: "YouTube",
                originalUrl: url,
            };
        }

        // 2. TikTok (@user/video/ID, /v/ID, embed, player/v1)
        if (url.includes("tiktok.com")) {
            if (url.includes("/player/v1/")) {
                return {
                    type: "tiktok",
                    embedUrl: url,
                    platformName: "TikTok",
                    originalUrl: url,
                };
            }
            const match = url.match(/(?:video|v|embed\/v\d+|embed|player\/v1)\/([0-9]+)/i);
            if (match && match[1]) {
                const videoId = match[1];
                return {
                    type: "tiktok",
                    embedUrl: `https://www.tiktok.com/player/v1/${videoId}?music_info=1&description=1`,
                    platformName: "TikTok",
                    originalUrl: url,
                };
            }
            return {
                type: "tiktok",
                platformName: "TikTok",
                originalUrl: url,
            };
        }

        // 3. Vimeo
        if (url.includes("vimeo.com")) {
            const match = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^/]*)\/videos\/|video\/|)(\d+)/);
            if (match && match[2]) {
                return {
                    type: "vimeo",
                    embedUrl: `https://player.vimeo.com/video/${match[2]}?autoplay=1&muted=1&loop=1`,
                    platformName: "Vimeo",
                    originalUrl: url,
                };
            }
        }

        // 4. Archivos directos de video (.mp4, .webm, .ogg, .mov, etc.)
        const clean = url.split("?")[0].toLowerCase();
        if (
            clean.endsWith(".mp4") ||
            clean.endsWith(".webm") ||
            clean.endsWith(".ogg") ||
            clean.endsWith(".mov") ||
            clean.endsWith(".m4v")
        ) {
            return {
                type: "video_file",
                fileUrl: url,
                platformName: "Video MP4",
                originalUrl: url,
            };
        }

        // 5. Fallback para enlaces HTTP de medios
        if (url.startsWith("http://") || url.startsWith("https://")) {
            return {
                type: "video_file",
                fileUrl: url,
                platformName: "Video",
                originalUrl: url,
            };
        }
    } catch {
        return null;
    }
    return null;
};
