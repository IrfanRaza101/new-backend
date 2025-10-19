const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: false,
    default: null
  },
  fileName: {
    type: String,
    required: [true, 'File name is required'],
    trim: true
  },
  originalName: {
    type: String,
    required: true,
    trim: true
  },
  fileType: {
    type: String,
    required: true,
    enum: ['pdf', 'image', 'document'],
    lowercase: true
  },
  mimeType: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true,
    max: [10485760, 'File size cannot exceed 10MB'] // 10MB in bytes
  },
  cloudinaryUrl: {
    type: String,
    required: true
  },
  cloudinaryPublicId: {
    type: String,
    required: true
  },
  reportType: {
    type: String,
    required: true,
    enum: [
      'blood_test',
      'urine_test',
      'x_ray',
      'mri',
      'ct_scan',
      'ultrasound',
      'ecg',
      'prescription',
      'discharge_summary',
      'vaccination_record',
      'other'
    ],
    lowercase: true
  },
  reportDate: {
    type: Date,
    required: [true, 'Report date is required']
  },
  doctorName: {
    type: String,
    trim: true
  },
  hospitalName: {
    type: String,
    trim: true
  },
  department: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  isProcessed: {
    type: Boolean,
    default: false
  },
  processingStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  processingError: {
    type: String
  },
  metadata: {
    extractedText: String,
    pageCount: Number,
    dimensions: {
      width: Number,
      height: Number
    }
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  archivedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
fileSchema.index({ user: 1, createdAt: -1 });
fileSchema.index({ user: 1, reportType: 1 });
fileSchema.index({ user: 1, reportDate: -1 });
fileSchema.index({ user: 1, isArchived: 1 });
fileSchema.index({ tags: 1 });
fileSchema.index({ processingStatus: 1 });

// Virtual for file URL with expiration
fileSchema.virtual('secureUrl').get(function() {
  // This will be handled by Cloudinary signed URLs in the controller
  return this.cloudinaryUrl;
});

// Pre-save middleware to set archived date
fileSchema.pre('save', function(next) {
  if (this.isModified('isArchived') && this.isArchived && !this.archivedAt) {
    this.archivedAt = new Date();
  }
  next();
});

// Static method to get files by report type
fileSchema.statics.getByReportType = function(userId, reportType) {
  return this.find({
    user: userId,
    reportType: reportType,
    isArchived: false
  }).sort({ reportDate: -1 });
};

// Static method to get recent files
fileSchema.statics.getRecentFiles = function(userId, limit = 10) {
  return this.find({
    user: userId,
    isArchived: false
  })
  .sort({ createdAt: -1 })
  .limit(limit)
  .populate('user', 'name email');
};

// Instance method to archive file
fileSchema.methods.archive = function() {
  this.isArchived = true;
  this.archivedAt = new Date();
  return this.save();
};

// Ensure virtual fields are serialized
fileSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('File', fileSchema);