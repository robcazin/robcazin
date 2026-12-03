"use client";

import { useState } from "react";
import { usePlayer } from "@/contexts/PlayerContext";
import type { Track, Collection } from "@/lib/types";
import { formatTime } from "@/lib/utils";

interface TrackRowProps {
  track: Track;
  collection: Collection;
  index: number;
  onPreview?: (id: string) => void;
  onPin?: (id: string) => void;
  detailActive?: boolean;
  pinned?: boolean;
}

function VideoIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
      <polygon points="2,1 11,6 2,11" />
    </svg>
  );
}

function AudioIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
      <polygon points="1,1 9,6 1,11" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M9 6.5L10.5 5C11.3 4.2 11.3 2.8 10.5 2L10 1.5C9.2 0.7 7.8 0.7 7 1.5L5.5 3M3 5.5L1.5 7C0.7 7.8 0.7 9.2 1.5 10L2 10.5C2.8 11.3 4.2 11.3 5 10.5L6.5 9M4.5 7.5L7.5 4.5" />
    </svg>
  );
}

export default function TrackRow({
  track,
  collection,
  index,
  onPreview,
  onPin,
  detailActive,
  pinned,
}: TrackRowProps) {
  const { currentTrack, status, playTrack } = usePlayer();
  const isCurrent = currentTrack?.id === track.id;
  const isPlaying = isCurrent && status === "playing";
  const accent = collection.accent ?? "var(--accent)";
  const highlighted = isCurrent || detailActive;
  const [hovered, setHovered] = useState(false);
  
  const isLink = track.kind === "link" || track.kind === "tool";
  const isMedia = track.kind === "audio" || track.kind === "video";

  const handleClick = () => {
    if (isLink && track.url) {
      window.open(track.url, "_blank", "noopener,noreferrer");
    } else if (isMedia) {
      onPin?.(track.id);
      playTrack(track, collection);
    }
  };

  return (
    <li>
      <button
        onClick={handleClick}
        onMouseEnter={() => {
          setHovered(true);
          if (isMedia) onPreview?.(track.id);
        }}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => isMedia && onPreview?.(track.id)}
        className="w-full text-left flex items-center gap-4 px-4 py-3.5 group transition-colors"
        style={{
          borderBottom: "1px solid var(--line)",
          background:
            highlighted || hovered
              ? `color-mix(in srgb, ${accent} 28%, var(--bg))`
              : undefined,
        }}
        aria-label={isLink ? `Open ${track.title}` : `Play ${track.title}`}
        aria-pressed={isCurrent}
      >
        {/* Index / play indicator */}
        <div
          className="font-mono-readout w-6 shrink-0 text-right"
          style={{ color: isCurrent ? accent : "var(--text-dim)" }}
        >
          {isLink ? (
            <span style={{ color: hovered ? accent : "var(--text-dim)" }}>
              <LinkIcon />
            </span>
          ) : isCurrent ? (
            isPlaying ? (
              <span className="inline-flex gap-0.5 items-end h-3">
                <span
                  className="w-0.5 rounded-sm animate-pulse"
                  style={{ height: "60%", background: accent }}
                />
                <span
                  className="w-0.5 rounded-sm animate-pulse"
                  style={{
                    height: "100%",
                    background: accent,
                    animationDelay: "0.15s",
                  }}
                />
                <span
                  className="w-0.5 rounded-sm animate-pulse"
                  style={{
                    height: "40%",
                    background: accent,
                    animationDelay: "0.3s",
                  }}
                />
              </span>
            ) : (
              <span style={{ color: accent }}>
                {track.kind === "video" ? <VideoIcon /> : <AudioIcon />}
              </span>
            )
          ) : (
            <span className="group-hover:hidden">{index + 1}</span>
          )}
          {!isCurrent && !isLink && (
            <span className="hidden group-hover:inline" style={{ color: accent }}>
              {track.kind === "video" ? <VideoIcon /> : <AudioIcon />}
            </span>
          )}
        </div>

        {/* Title */}
        <div className="flex-1 min-w-0">
          <p
            className="text-sm font-medium truncate"
            style={{ color: "var(--text)" }}
          >
            {track.title}
          </p>
        </div>

        {/* Kind badge */}
        {(track.kind === "video" || track.kind === "link" || track.kind === "tool") && (
          <span
            className="label-caps shrink-0 hidden sm:block"
            style={{ color: "var(--text-dim)" }}
          >
            {track.kind === "link" ? "external" : track.kind}
          </span>
        )}

        {/* Duration */}
        {track.duration && (
          <span className="font-mono-readout shrink-0">
            {formatTime(track.duration)}
          </span>
        )}
      </button>
    </li>
  );
}
