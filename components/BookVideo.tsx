"use client";

import { ImageKitProvider, Video } from "@imagekit/next";

import config from "@/lib/config";
import { cn } from "@/lib/utils";

interface Props {
  videoUrl: string;
  className?: string;
}

const BookVideo = ({ videoUrl, className }: Props) => {
  return (
    <ImageKitProvider urlEndpoint={videoUrl}>
      <Video
        src={videoUrl}
        title="Book Trailer"
        lang="en"
        controls
        preload="auto"
        className={cn("w-full rounded-xl", className)}
      />
    </ImageKitProvider>
  );
};

export default BookVideo;