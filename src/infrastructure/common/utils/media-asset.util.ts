export interface MediaAssetResponse {
  uploaderId?: string;
  fileUrl: string;
  originalName?: string;
  publicId: string;
  fileSize?: number;
}

export function parseMediaAsset(
  rawAsset?: string,
  uploaderId?: string,
): MediaAssetResponse | undefined {
  if (
    rawAsset === undefined ||
    rawAsset === null ||
    rawAsset.trim().length === 0
  ) {
    return undefined;
  }

  let publicId = rawAsset;
  let fileUrl = rawAsset;

  if (rawAsset.startsWith('http://') || rawAsset.startsWith('https://')) {
    const match = rawAsset.match(
      /\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/,
    );
    publicId = match ? match[1] : rawAsset;
  } else {
    fileUrl = `https://res.cloudinary.com/duhncgkpo/image/upload/${rawAsset}`;
  }

  return {
    uploaderId,
    fileUrl,
    originalName: publicId.split('/').pop(),
    publicId,
  };
}
