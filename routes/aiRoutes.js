const express = require('express');
const { body, query, param } = require('express-validator');
const { protect } = require('../middleware/auth');
const {
  getFileInsights,
  getAllInsights,
  generateHealthSummaryReport,
  askQuestion,
  updateInsightFeedback,
  getInsightsBySeverity
} = require('../controllers/aiController');

const router = express.Router();

// Validation rules
const healthSummaryValidation = [
  body('timeframe')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Timeframe must be between 1 and 365 days'),
  body('includeVitals')
    .optional()
    .isBoolean()
    .withMessage('Include vitals must be a boolean'),
  body('includeReports')
    .optional()
    .isBoolean()
    .withMessage('Include reports must be a boolean')
];

const questionValidation = [
  body('question')
    .notEmpty()
    .withMessage('Question is required')
    .isLength({ min: 5, max: 500 })
    .withMessage('Question must be between 5 and 500 characters')
    .matches(/^[a-zA-Z0-9\s\?\.\,\!\-\(\)]+$/)
    .withMessage('Question contains invalid characters'),
  body('includePersonalData')
    .optional()
    .isBoolean()
    .withMessage('Include personal data must be a boolean')
];

const feedbackValidation = [
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('feedback')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Feedback must not exceed 1000 characters'),
  body('isHelpful')
    .optional()
    .isBoolean()
    .withMessage('Is helpful must be a boolean')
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
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'confidence', 'processingTime'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc')
];

const severityValidation = [
  param('level')
    .notEmpty()
    .withMessage('Severity level is required')
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid severity level')
];

// Apply protection to all routes
router.use(protect);

// @route   GET /api/ai/insights
// @desc    Get all AI insights for user
// @access  Private
router.get('/insights', queryValidation, getAllInsights);

// @route   GET /api/ai/insights/severity/:level
// @desc    Get insights by severity level
// @access  Private
router.get('/insights/severity/:level', severityValidation, getInsightsBySeverity);

// @route   GET /api/ai/insights/:fileId
// @desc    Get AI insights for a specific file
// @access  Private
router.get('/insights/:fileId', getFileInsights);

// @route   PATCH /api/ai/insights/:id/feedback
// @desc    Update AI insight feedback
// @access  Private
router.patch('/insights/:id/feedback', feedbackValidation, updateInsightFeedback);

// @route   POST /api/ai/health-summary
// @desc    Generate comprehensive health summary
// @access  Private
router.post('/health-summary', healthSummaryValidation, generateHealthSummaryReport);

// @route   POST /api/ai/ask-question
// @desc    Ask health-related question to AI
// @access  Private
router.post('/ask-question', questionValidation, askQuestion);

module.exports = router;