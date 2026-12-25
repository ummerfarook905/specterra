// Shrinks an image in the browser until it is at most maxBytes, so uploads
// stay small. Images already under the limit are returned unchanged.

const DEFAULT_MAX_BYTES = 1024 * 1024; // 1 MB
const START_MAX_DIMENSION = 2560;
const MIN_DIMENSION = 320;
const QUALITIES = [0.85, 0.75, 0.65, 0.55];

const EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const toBlob = (canvas, type, quality) =>
  new Promise((resolve) => canvas.toBlob(resolve, type, quality));

const renameFile = (name, type) =>
  name.replace(/\.[^.]+$/, "") + (EXTENSIONS[type] || "");

const loadImage = async (file) => {
  if ("createImageBitmap" in window) {
    // Rotates photos according to their EXIF orientation
    return createImageBitmap(file, { imageOrientation: "from-image" });
  }

  const url = URL.createObjectURL(file);

  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
};

// JPEG stays JPEG. PNG and WEBP become WEBP, which keeps transparency.
// Browsers that cannot encode WEBP return PNG instead, and PNG is then
// shrunk by size alone, since it has no quality setting.
const pickOutputType = (file) =>
  file.type === "image/jpeg" ? "image/jpeg" : "image/webp";

export const compressImage = async (
  file,
  { maxBytes = DEFAULT_MAX_BYTES } = {}
) => {
  if (!file || file.size <= maxBytes) return file;

  const image = await loadImage(file);
  const sourceWidth = image.width;
  const sourceHeight = image.height;

  let scale = Math.min(
    1,
    START_MAX_DIMENSION / Math.max(sourceWidth, sourceHeight)
  );
  let type = pickOutputType(file);
  let smallest = null;

  try {
    while (true) {
      const width = Math.max(1, Math.round(sourceWidth * scale));
      const height = Math.max(1, Math.round(sourceHeight * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");

      if (type === "image/jpeg") {
        // JPEG has no transparency, so fill it white instead of black
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
      }

      context.drawImage(image, 0, 0, width, height);

      for (const quality of QUALITIES) {
        const blob = await toBlob(canvas, type, quality);
        if (!blob) continue;

        // The browser could not encode this type and returned PNG
        if (blob.type !== type) type = blob.type;

        if (!smallest || blob.size < smallest.size) smallest = blob;
        if (blob.size <= maxBytes) break;

        // Quality does not affect PNG, so try a smaller size instead
        if (blob.type === "image/png") break;
      }

      const tooSmall = Math.max(width, height) <= MIN_DIMENSION;

      if (smallest?.size <= maxBytes || tooSmall) break;

      scale *= 0.8;
    }
  } finally {
    image.close?.();
  }

  if (!smallest || smallest.size >= file.size) return file;

  return new File([smallest], renameFile(file.name, smallest.type), {
    type: smallest.type,
    lastModified: Date.now(),
  });
};
