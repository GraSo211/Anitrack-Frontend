"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const PLACEHOLDER = "/coverImagePlaceholder.png";

export default function CoverImageWithFallback({ src, ...props }: ImageProps) {
    const [failedSrc, setFailedSrc] = useState<ImageProps["src"] | null>(null);
    const showPlaceholder = failedSrc !== null && failedSrc === src;

    return (
        <Image
            {...props}
            src={showPlaceholder ? PLACEHOLDER : src}
            onError={() => setFailedSrc(src)}
        />
    );
}
