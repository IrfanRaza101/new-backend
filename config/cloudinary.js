const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Upload file to Cloudinary
const uploadToCloudinary = async (filePath, options = {}) => {
  try {
    const defaultOptions = {
      folder: 'healthmate/reports',
      resource_type: 'auto',
      quality: 'auto',
      fetch_format: 'auto'
    };

    const uploadOptions = { ...defaultOptions, ...options };
    
    const result = await cloudinary.uploader.upload(filePath, uploadOptions);
    
    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      bytes: result.bytes,
      width: result.width,
      height: result.height,
      pages: result.pages || 1
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Upload buffer to Cloudinary
const uploadBufferToCloudinary = async (buffer, options = {}) => {
  try {
    return new Promise((resolve, reject) => {
      const defaultOptions = {
        folder: 'healthmate/reports',
        resource_type: 'auto',
        quality: 'auto',
        fetch_format: 'auto'
      };

      const uploadOptions = { ...defaultOptions, ...options };

      cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) {
            console.error('Cloudinary buffer upload error:', error);
            reject({
              success: false,
              error: error.message
            });
          } else {
            resolve({
              success: true,
              url: result.secure_url,
              publicId: result.public_id,
              format: result.format,
              bytes: result.bytes,
              width: result.width,
              height: result.height,
              pages: result.pages || 1
            });
          }
        }
      ).end(buffer);
    });
  } catch (error) {
    console.error('Cloudinary buffer upload error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Delete file from Cloudinary
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return {
      success: result.result === 'ok',
      result: result.result
    };
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Generate signed URL for secure access
const generateSignedUrl = (publicId, options = {}) => {
  try {
    const defaultOptions = {
      sign_url: true,
      type: 'authenticated',
      expires_at: Math.floor(Date.now() / 1000) + (60 * 60) // 1 hour
    };

    const signOptions = { ...defaultOptions, ...options };
    
    const signedUrl = cloudinary.url(publicId, signOptions);
    
    return {
      success: true,
      url: signedUrl
    };
  } catch (error) {
    console.error('Cloudinary signed URL error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Get file info from Cloudinary
const getFileInfo = async (publicId) => {
  try {
    const result = await cloudinary.api.resource(publicId);
    return {
      success: true,
      info: {
        publicId: result.public_id,
        format: result.format,
        bytes: result.bytes,
        width: result.width,
        height: result.height,
        pages: result.pages || 1,
        createdAt: result.created_at,
        url: result.secure_url
      }
    };
  } catch (error) {
    console.error('Cloudinary get file info error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Transform image (resize, crop, etc.)
const transformImage = (publicId, transformations = {}) => {
  try {
    const defaultTransformations = {
      quality: 'auto',
      fetch_format: 'auto'
    };

    const transforms = { ...defaultTransformations, ...transformations };
    
    const transformedUrl = cloudinary.url(publicId, transforms);
    
    return {
      success: true,
      url: transformedUrl
    };
  } catch (error) {
    console.error('Cloudinary transform error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  cloudinary,
  uploadToCloudinary,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
  generateSignedUrl,
  getFileInfo,
  transformImage
};