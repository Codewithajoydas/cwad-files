// lib/image/compress-image.ts
import imageCompression, { Options } from "browser-image-compression";

interface CompressImageParams {
    maxSizeMB: number;
    maxWidthOrHeight: number;
    useWebWorker?: boolean;
    img_file: File;
}

export default async function compressImage({
    maxSizeMB,
    maxWidthOrHeight,
    useWebWorker = true,
    img_file,
}: CompressImageParams): Promise<File> {
    const options: Options = {
        maxSizeMB,
        maxWidthOrHeight,
        useWebWorker,
    };

    try {
        return await imageCompression(img_file, options);
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Failed to compress image";
        console.error("Error compressing image:", message);
        throw new Error(message);
    }
}
