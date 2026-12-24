import cloudinary from "../config/cloudinary.js";

// Memory me pada file (buffer) ko Cloudinary par stream karta hai
export const uploadBuffer = (buffer, options = {}) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });

export const deleteFile = (publicId, resourceType = "image", type = "upload") =>
  cloudinary.uploader.destroy(publicId, { resource_type: resourceType, type });

// Disk par padi file (path) ko Cloudinary par upload karta hai
export const uploadFromPath = (filePath, options = {}) =>
  cloudinary.uploader.upload(filePath, options);

// Signed delivery URL. Authenticated asset bina signature ke nahi khulta.
export const getSignedUrl = (publicId, resourceType = "video", format) =>
  cloudinary.url(publicId, {
    resource_type: resourceType,
    type: "authenticated",
    sign_url: true,
    secure: true,
    ...(format && { format }),
  });