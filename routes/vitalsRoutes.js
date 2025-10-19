const express = require('express');
const { body, query } = require('express-validator');
const { protect } = require('../middleware/auth');
const {
  addVitals,
  getVitals,
  getVital,
  updateVital,
  deleteVital,
  getLatestVitals,
  getVitalsTrends,
  getVitalsByDateRange
} = require('../controllers/vitalsController');

const router = express.Router();

// Validation rules
const vitalsValidation = [
  body('recordedAt')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
  
  // Blood Pressure validation
  body('bloodPressure.systolic')
    .optional()
    .isInt({ min: 50, max: 300 })
    .withMessage('Systolic pressure must be between 50 and 300'),
  body('bloodPressure.diastolic')
    .optional()
    .isInt({ min: 30, max: 200 })
    .withMessage('Diastolic pressure must be between 30 and 200'),
  body('bloodPressure.unit')
    .optional()
    .isIn(['mmHg'])
    .withMessage('Blood pressure unit must be mmHg'),

  // Blood Sugar validation
  body('bloodSugar.fasting')
    .optional()
    .isFloat({ min: 30, max: 600 })
    .withMessage('Fasting blood sugar must be between 30 and 600'),
  body('bloodSugar.random')
    .optional()
    .isFloat({ min: 30, max: 600 })
    .withMessage('Random blood sugar must be between 30 and 600'),
  body('bloodSugar.postMeal')
    .optional()
    .isFloat({ min: 30, max: 600 })
    .withMessage('Post meal blood sugar must be between 30 and 600'),
  body('bloodSugar.unit')
    .optional()
    .isIn(['mg/dL', 'mmol/L'])
    .withMessage('Blood sugar unit must be mg/dL or mmol/L'),

  // Weight validation
  body('weight.value')
    .optional()
    .isFloat({ min: 10, max: 500 })
    .withMessage('Weight must be between 10 and 500'),
  body('weight.unit')
    .optional()
    .isIn(['kg', 'lbs'])
    .withMessage('Weight unit must be kg or lbs'),

  // Height validation
  body('height.value')
    .optional()
    .isFloat({ min: 50, max: 300 })
    .withMessage('Height must be between 50 and 300'),
  body('height.unit')
    .optional()
    .isIn(['cm', 'ft', 'in'])
    .withMessage('Height unit must be cm, ft, or in'),

  // Temperature validation
  body('temperature.value')
    .optional()
    .isFloat({ min: 90, max: 110 })
    .withMessage('Temperature must be between 90 and 110'),
  body('temperature.unit')
    .optional()
    .isIn(['F', 'C'])
    .withMessage('Temperature unit must be F or C'),

  // Heart Rate validation
  body('heartRate.value')
    .optional()
    .isInt({ min: 30, max: 250 })
    .withMessage('Heart rate must be between 30 and 250'),
  body('heartRate.unit')
    .optional()
    .isIn(['bpm'])
    .withMessage('Heart rate unit must be bpm'),

  // Oxygen Saturation validation
  body('oxygenSaturation.value')
    .optional()
    .isFloat({ min: 70, max: 100 })
    .withMessage('Oxygen saturation must be between 70 and 100'),
  body('oxygenSaturation.unit')
    .optional()
    .isIn(['%'])
    .withMessage('Oxygen saturation unit must be %'),

  // Cholesterol validation
  body('cholesterol.total')
    .optional()
    .isFloat({ min: 100, max: 500 })
    .withMessage('Total cholesterol must be between 100 and 500'),
  body('cholesterol.ldl')
    .optional()
    .isFloat({ min: 50, max: 300 })
    .withMessage('LDL cholesterol must be between 50 and 300'),
  body('cholesterol.hdl')
    .optional()
    .isFloat({ min: 20, max: 150 })
    .withMessage('HDL cholesterol must be between 20 and 150'),
  body('cholesterol.triglycerides')
    .optional()
    .isFloat({ min: 50, max: 1000 })
    .withMessage('Triglycerides must be between 50 and 1000'),
  body('cholesterol.unit')
    .optional()
    .isIn(['mg/dL', 'mmol/L'])
    .withMessage('Cholesterol unit must be mg/dL or mmol/L'),

  // Custom vitals validation
  body('customVitals')
    .optional()
    .isArray()
    .withMessage('Custom vitals must be an array'),
  body('customVitals.*.name')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('Custom vital name must be between 1 and 50 characters'),
  body('customVitals.*.value')
    .optional()
    .isNumeric()
    .withMessage('Custom vital value must be numeric'),
  body('customVitals.*.unit')
    .optional()
    .isLength({ min: 1, max: 20 })
    .withMessage('Custom vital unit must be between 1 and 20 characters'),

  // Other fields validation
  body('symptoms')
    .optional()
    .isArray()
    .withMessage('Symptoms must be an array'),
  body('medications')
    .optional()
    .isArray()
    .withMessage('Medications must be an array'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes must not exceed 1000 characters'),
  body('mood')
    .optional()
    .isIn(['excellent', 'good', 'fair', 'poor', 'very_poor'])
    .withMessage('Invalid mood value'),
  body('sleepHours')
    .optional()
    .isFloat({ min: 0, max: 24 })
    .withMessage('Sleep hours must be between 0 and 24'),
  body('exerciseMinutes')
    .optional()
    .isInt({ min: 0, max: 1440 })
    .withMessage('Exercise minutes must be between 0 and 1440'),
  body('waterIntake')
    .optional()
    .isFloat({ min: 0, max: 20 })
    .withMessage('Water intake must be between 0 and 20 liters')
];

const queryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid start date format'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid end date format'),
  query('vitalType')
    .optional()
    .isIn(['bloodPressure', 'bloodSugar', 'weight', 'height', 'temperature', 'heartRate', 'oxygenSaturation', 'cholesterol'])
    .withMessage('Invalid vital type'),
  query('sortBy')
    .optional()
    .isIn(['recordedAt', 'createdAt'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc')
];

const trendsValidation = [
  query('vitalType')
    .notEmpty()
    .withMessage('Vital type is required')
    .isIn(['bloodPressure', 'bloodSugar', 'weight', 'height', 'temperature', 'heartRate', 'oxygenSaturation', 'cholesterol'])
    .withMessage('Invalid vital type'),
  query('days')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Days must be between 1 and 365')
];

const dateRangeValidation = [
  query('startDate')
    .notEmpty()
    .withMessage('Start date is required')
    .isISO8601()
    .withMessage('Invalid start date format'),
  query('endDate')
    .notEmpty()
    .withMessage('End date is required')
    .isISO8601()
    .withMessage('Invalid end date format')
];

// Apply protection to all routes
router.use(protect);

// @route   POST /api/vitals
// @desc    Add new vitals entry
// @access  Private
router.post('/', vitalsValidation, addVitals);

// @route   GET /api/vitals
// @desc    Get user vitals with filtering and pagination
// @access  Private
router.get('/', queryValidation, getVitals);

// @route   GET /api/vitals/latest
// @desc    Get latest vitals for dashboard
// @access  Private
router.get('/latest', getLatestVitals);

// @route   GET /api/vitals/trends
// @desc    Get vitals trends
// @access  Private
router.get('/trends', trendsValidation, getVitalsTrends);

// @route   GET /api/vitals/range
// @desc    Get vitals by date range
// @access  Private
router.get('/range', dateRangeValidation, getVitalsByDateRange);

// @route   GET /api/vitals/:id
// @desc    Get single vital entry
// @access  Private
router.get('/:id', getVital);

// @route   PUT /api/vitals/:id
// @desc    Update vital entry
// @access  Private
router.put('/:id', vitalsValidation, updateVital);

// @route   DELETE /api/vitals/:id
// @desc    Delete vital entry
// @access  Private
router.delete('/:id', deleteVital);

module.exports = router;