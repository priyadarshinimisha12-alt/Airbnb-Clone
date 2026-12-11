import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const LOCAL_UPLOAD_DIR = path.resolve("uploads", "properties");

export const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export const propertyImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per image
    files: 10,
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const err = new Error("Only JPG, PNG, and WEBP image files are allowed");
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

export const uploadPropertyImage = async (file, req) => {
  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "airbnb-clone/properties",
          resource_type: "image",
        },
        (err, uploadRes) => {
          if (err) return reject(err);
          return resolve(uploadRes);
        }
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      source: "cloudinary",
    };
  }

  await fs.promises.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const ext = MIME_TO_EXT[file.mimetype] || ".jpg";
  const filename = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.join(LOCAL_UPLOAD_DIR, filename);
  await fs.promises.writeFile(targetPath, file.buffer);

  const baseUrl = `${req.protocol}://${req.get("host")}`;
  return {
    url: `${baseUrl}/uploads/properties/${filename}`,
    publicId: filename,
    source: "local",
  };
};

export const deleteUploadedImage = async (asset) => {
  if (!asset || !asset.publicId) return;

  if (asset.source === "cloudinary" && isCloudinaryConfigured()) {
    await cloudinary.uploader.destroy(asset.publicId).catch(() => {});
    return;
  }

  if (asset.source === "local") {
    const safeName = path.basename(asset.publicId);
    const targetPath = path.join(LOCAL_UPLOAD_DIR, safeName);
    await fs.promises.unlink(targetPath).catch(() => {});
  }
};
