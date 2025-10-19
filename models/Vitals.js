const mongoose = require('mongoose');

const vitalsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  recordDate: {
    type: Date,
    required: [true, 'Record date is required'],
    default: Date.now
  },
  bloodPressure: {
    systolic: {
      type: Number,
      min: [50, 'Systolic pressure too low'],
      max: [300, 'Systolic pressure too high']
    },
    diastolic: {
      type: Number,
      min: [30, 'Diastolic pressure too low'],
      max: [200, 'Diastolic pressure too high']
    },
    unit: {
      type: String,
      default: 'mmHg'
    }
  },
  bloodSugar: {
    value: {
      type: Number,
      min: [20, 'Blood sugar too low'],
      max: [800, 'Blood sugar too high']
    },
    type: {
      type: String,
      enum: ['fasting', 'random', 'post_meal', 'hba1c'],
      lowercase: true
    },
    unit: {
      type: String,
      default: 'mg/dL'
    },
    mealTiming: {
      type: String,
      enum: ['before_meal', 'after_meal', 'bedtime'],
      lowercase: true
    }
  },
  weight: {
    value: {
      type: Number,
      min: [10, 'Weight too low'],
      max: [500, 'Weight too high']
    },
    unit: {
      type: String,
      enum: ['kg', 'lbs'],
      default: 'kg'
    }
  },
  height: {
    value: {
      type: Number,
      min: [50, 'Height too low'],
      max: [300, 'Height too high']
    },
    unit: {
      type: String,
      enum: ['cm', 'ft'],
      default: 'cm'
    }
  },
  temperature: {
    value: {
      type: Number,
      min: [90, 'Temperature too low'],
      max: [110, 'Temperature too high']
    },
    unit: {
      type: String,
      enum: ['celsius', 'fahrenheit'],
      default: 'celsius'
    }
  },
  heartRate: {
    value: {
      type: Number,
      min: [30, 'Heart rate too low'],
      max: [220, 'Heart rate too high']
    },
    unit: {
      type: String,
      default: 'bpm'
    }
  },
  oxygenSaturation: {
    value: {
      type: Number,
      min: [70, 'Oxygen saturation too low'],
      max: [100, 'Oxygen saturation too high']
    },
    unit: {
      type: String,
      default: '%'
    }
  },
  cholesterol: {
    total: Number,
    ldl: Number,
    hdl: Number,
    triglycerides: Number,
    unit: {
      type: String,
      default: 'mg/dL'
    }
  },
  customVitals: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    value: {
      type: String,
      required: true
    },
    unit: String,
    normalRange: String
  }],
  symptoms: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  medications: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    dosage: String,
    frequency: String,
    startDate: Date,
    endDate: Date
  }],
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    trim: true
  },
  mood: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor', 'very_poor'],
    lowercase: true
  },
  sleepHours: {
    type: Number,
    min: [0, 'Sleep hours cannot be negative'],
    max: [24, 'Sleep hours cannot exceed 24']
  },
  exerciseMinutes: {
    type: Number,
    min: [0, 'Exercise minutes cannot be negative'],
    max: [1440, 'Exercise minutes cannot exceed 24 hours']
  },
  waterIntake: {
    value: {
      type: Number,
      min: [0, 'Water intake cannot be negative']
    },
    unit: {
      type: String,
      enum: ['liters', 'glasses', 'ml'],
      default: 'glasses'
    }
  },
  recordedBy: {
    type: String,
    enum: ['self', 'doctor', 'nurse', 'family_member'],
    default: 'self'
  },
  location: {
    type: String,
    enum: ['home', 'hospital', 'clinic', 'pharmacy'],
    default: 'home'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
vitalsSchema.index({ user: 1, recordDate: -1 });
vitalsSchema.index({ user: 1, createdAt: -1 });
vitalsSchema.index({ 'bloodPressure.systolic': 1 });
vitalsSchema.index({ 'bloodSugar.value': 1 });
vitalsSchema.index({ 'weight.value': 1 });
vitalsSchema.index({ tags: 1 });

// Virtual for BMI calculation
vitalsSchema.virtual('bmi').get(function() {
  if (this.weight && this.weight.value && this.height && this.height.value) {
    let weightInKg = this.weight.value;
    let heightInM = this.height.value;
    
    // Convert weight to kg if needed
    if (this.weight.unit === 'lbs') {
      weightInKg = this.weight.value * 0.453592;
    }
    
    // Convert height to meters if needed
    if (this.height.unit === 'ft') {
      heightInM = this.height.value * 0.3048;
    } else if (this.height.unit === 'cm') {
      heightInM = this.height.value / 100;
    }
    
    const bmi = weightInKg / (heightInM * heightInM);
    return Math.round(bmi * 10) / 10;
  }
  return null;
});

// Virtual for BMI category
vitalsSchema.virtual('bmiCategory').get(function() {
  const bmi = this.bmi;
  if (!bmi) return null;
  
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'overweight';
  return 'obese';
});

// Virtual for blood pressure category
vitalsSchema.virtual('bpCategory').get(function() {
  if (!this.bloodPressure || !this.bloodPressure.systolic || !this.bloodPressure.diastolic) {
    return null;
  }
  
  const sys = this.bloodPressure.systolic;
  const dia = this.bloodPressure.diastolic;
  
  if (sys < 120 && dia < 80) return 'normal';
  if (sys < 130 && dia < 80) return 'elevated';
  if (sys < 140 || dia < 90) return 'stage1_hypertension';
  if (sys < 180 || dia < 120) return 'stage2_hypertension';
  return 'hypertensive_crisis';
});

// Static method to get vitals by date range
vitalsSchema.statics.getByDateRange = function(userId, startDate, endDate) {
  return this.find({
    user: userId,
    recordDate: {
      $gte: startDate,
      $lte: endDate
    }
  }).sort({ recordDate: -1 });
};

// Static method to get latest vitals
vitalsSchema.statics.getLatest = function(userId) {
  return this.findOne({ user: userId })
    .sort({ recordDate: -1 });
};

// Static method to get vitals trends
vitalsSchema.statics.getTrends = function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.find({
    user: userId,
    recordDate: { $gte: startDate }
  })
  .sort({ recordDate: 1 })
  .select('recordDate bloodPressure bloodSugar weight heartRate');
};

// Instance method to check if vitals are within normal range
vitalsSchema.methods.checkNormalRanges = function() {
  const alerts = [];
  
  // Blood pressure check
  if (this.bloodPressure && this.bloodPressure.systolic && this.bloodPressure.diastolic) {
    if (this.bloodPressure.systolic > 140 || this.bloodPressure.diastolic > 90) {
      alerts.push({
        type: 'blood_pressure',
        message: 'Blood pressure is high',
        messageUrdu: 'Blood pressure zyada hai'
      });
    }
  }
  
  // Blood sugar check
  if (this.bloodSugar && this.bloodSugar.value) {
    if (this.bloodSugar.type === 'fasting' && this.bloodSugar.value > 126) {
      alerts.push({
        type: 'blood_sugar',
        message: 'Fasting blood sugar is high',
        messageUrdu: 'Khali pet sugar zyada hai'
      });
    }
  }
  
  return alerts;
};

// Ensure virtual fields are serialized
vitalsSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Vitals', vitalsSchema);