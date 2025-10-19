const mongoose = require('mongoose');

const aiInsightSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  file: {
    type: mongoose.Schema.ObjectId,
    ref: 'File',
    required: true
  },
  geminiResponse: {
    type: String,
    required: true
  },
  summary: {
    english: {
      type: String,
      required: true
    },
    romanUrdu: {
      type: String,
      required: true
    }
  },
  keyFindings: [{
    parameter: {
      type: String,
      required: true
    },
    value: {
      type: String,
      required: true
    },
    normalRange: {
      type: String
    },
    status: {
      type: String,
      enum: ['normal', 'high', 'low', 'critical', 'abnormal'],
      required: true
    },
    significance: {
      english: String,
      romanUrdu: String
    }
  }],
  abnormalValues: [{
    parameter: String,
    value: String,
    normalRange: String,
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe', 'critical']
    },
    explanation: {
      english: String,
      romanUrdu: String
    }
  }],
  doctorQuestions: {
    english: [{
      type: String
    }],
    romanUrdu: [{
      type: String
    }]
  },
  recommendations: {
    foodsToAvoid: {
      english: [String],
      romanUrdu: [String]
    },
    recommendedFoods: {
      english: [String],
      romanUrdu: [String]
    },
    homeRemedies: {
      english: [String],
      romanUrdu: [String]
    },
    lifestyle: {
      english: [String],
      romanUrdu: [String]
    }
  },
  riskFactors: [{
    factor: {
      english: String,
      romanUrdu: String
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    }
  }],
  followUpSuggestions: {
    english: [String],
    romanUrdu: [String]
  },
  disclaimer: {
    english: {
      type: String,
      default: "This AI analysis is for understanding only, not for medical advice. Always consult your doctor before making any decision."
    },
    romanUrdu: {
      type: String,
      default: "Yeh AI analysis sirf samajhne ke liye hai, ilaaj ke liye nahi. Koi bhi faisla karne se pehle apne doctor se zaroor mashwara karein."
    }
  },
  confidence: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  processingTime: {
    type: Number, // in milliseconds
    default: 0
  },
  geminiModel: {
    type: String,
    default: 'gemini-1.5-pro'
  },
  isReviewed: {
    type: Boolean,
    default: false
  },
  reviewedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  userFeedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    isHelpful: Boolean
  }
}, {
  timestamps: true
});

// Indexes for better query performance
aiInsightSchema.index({ user: 1, createdAt: -1 });
aiInsightSchema.index({ file: 1 });
aiInsightSchema.index({ user: 1, file: 1 }, { unique: true });
aiInsightSchema.index({ 'keyFindings.status': 1 });
aiInsightSchema.index({ confidence: -1 });

// Virtual for overall health status
aiInsightSchema.virtual('overallStatus').get(function() {
  if (!this.keyFindings || this.keyFindings.length === 0) {
    return 'unknown';
  }
  
  const criticalCount = this.keyFindings.filter(f => f.status === 'critical').length;
  const abnormalCount = this.keyFindings.filter(f => f.status === 'abnormal' || f.status === 'high' || f.status === 'low').length;
  
  if (criticalCount > 0) return 'critical';
  if (abnormalCount > 0) return 'attention_needed';
  return 'normal';
});

// Static method to get insights by status
aiInsightSchema.statics.getByStatus = function(userId, status) {
  return this.find({
    user: userId,
    'keyFindings.status': status
  })
  .populate('file', 'fileName reportType reportDate')
  .sort({ createdAt: -1 });
};

// Static method to get recent insights
aiInsightSchema.statics.getRecentInsights = function(userId, limit = 5) {
  return this.find({ user: userId })
    .populate('file', 'fileName reportType reportDate')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Instance method to add user feedback
aiInsightSchema.methods.addFeedback = function(rating, comment, isHelpful) {
  this.userFeedback = {
    rating,
    comment,
    isHelpful,
    submittedAt: new Date()
  };
  return this.save();
};

// Pre-save middleware to set review date
aiInsightSchema.pre('save', function(next) {
  if (this.isModified('isReviewed') && this.isReviewed && !this.reviewedAt) {
    this.reviewedAt = new Date();
  }
  next();
});

// Ensure virtual fields are serialized
aiInsightSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('AiInsight', aiInsightSchema);