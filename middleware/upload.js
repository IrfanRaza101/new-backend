const multer = require('multer');
const path = require('path');

// Configure multer for file upload
const storage = multer.memoryStorage();

// File filter function
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedTypes = {
    'application/pdf': 'pdf',
    'image/jpeg': 'image',
    'image/jpg': 'image',
    'image/png': 'image',
    'image/gif': 'image',
    'image/webp': 'image',
    'image/bmp': 'image',
    'image/tiff': 'image'
  };

  if (allowedTypes[file.mimetype]) {
    req.fileType = allowedTypes[file.mimetype];
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF and image files are allowed.'), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 1 // Only one file at a time
  }
});

// Error handling middleware for multer
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    let message = 'File upload error';
    let messageUrdu = 'File upload mein problem hai';

    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        message = 'File size too large. Maximum size is 10MB.';
        messageUrdu = 'File ka size zyada hai. Maximum 10MB allowed hai.';
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'Too many files. Only one file allowed.';
        messageUrdu = 'Zyada files hain. Sirf ek file allowed hai.';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Unexpected file field.';
        messageUrdu = 'Galat file field hai.';
        break;
      default:
        message = 'File upload failed.';
        messageUrdu = 'File upload nahi ho saki.';
    }

    return res.status(400).json({
      success: false,
      message,
      messageUrdu,
      error: error.code
    });
  }

  if (error.message === 'Invalid file type. Only PDF and image files are allowed.') {
    return res.status(400).json({
      success: false,
      message: 'Invalid file type. Only PDF and image files are allowed.',
      messageUrdu: 'Galat file type. Sirf PDF aur image files allowed hain.',
      error: 'INVALID_FILE_TYPE'
    });
  }

  next(error);
};

// Validate file before processing
const validateFile = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded',
      messageUrdu: 'Koi file upload nahi ki gayi'
    });
  }

  // Additional validation
  const file = req.file;
  
  // Check file size again (just to be sure)
  if (file.size > 10 * 1024 * 1024) {
    return res.status(400).json({
      success: false,
      message: 'File size too large. Maximum size is 10MB.',
      messageUrdu: 'File ka size zyada hai. Maximum 10MB allowed hai.'
    });
  }

  // Check if buffer exists
  if (!file.buffer) {
    return res.status(400).json({
      success: false,
      message: 'File data is corrupted',
      messageUrdu: 'File ka data corrupt hai'
    });
  }

  next();
};

// Get file extension from mimetype
const getFileExtension = (mimetype) => {
  const extensions = {
    'application/pdf': 'pdf',
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'image/bmp': 'bmp',
    'image/tiff': 'tiff'
  };
  
  return extensions[mimetype] || 'unknown';
};

// Generate unique filename
const generateFileName = (originalName, userId) => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  const extension = path.extname(originalName);
  
  return `${userId}_${timestamp}_${random}${extension}`;
};

// Single file upload middleware
const uploadSingle = upload.single('file');

// Multiple files upload middleware (if needed in future)
const uploadMultiple = upload.array('files', 5);

module.exports = {
  uploadSingle,
  uploadMultiple,
  handleUploadError,
  validateFile,
  getFileExtension,
  generateFileName
};