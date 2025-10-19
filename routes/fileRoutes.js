const express = require('express');
const { body, query } = require('express-validator');
const { protect } = require('../middleware/auth');
const { uploadSingle, validateFile } = require('../middleware/upload');
const {
  uploadFile,
  getFiles,
  getFile,
  updateFile,
  deleteFile,
  toggleArchive,
  downloadFile
} = require('../controllers/fileController');

const router = express.Router();

// Validation rules
const uploadValidation = [
  body('reportType')
    .notEmpty()
    .withMessage('Report type is required')
    .isIn(['blood_test', 'urine_test', 'x_ray', 'mri', 'ct_scan', 'ultrasound', 'ecg', 'prescription', 'discharge_summary', 'other'])
    .withMessage('Invalid report type'),
  body('reportDate')
    .notEmpty()
    .withMessage('Report date is required')
    .isISO8601()
    .withMessage('Invalid date format'),
  body('doctorName')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Doctor name must be between 2 and 100 characters'),
  body('hospitalName')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Hospital name must be between 2 and 100 characters'),
  body('department')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Department must be between 2 and 50 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  body('tags')
    .optional()
    .isString()
    .withMessage('Tags must be a comma-separated string')
];

const updateValidation = [
  body('reportType')
    .optional()
    .isIn(['blood_test', 'urine_test', 'x_ray', 'mri', 'ct_scan', 'ultrasound', 'ecg', 'prescription', 'discharge_summary', 'other'])
    .withMessage('Invalid report type'),
  body('reportDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
  body('doctorName')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Doctor name must be between 2 and 100 characters'),
  body('hospitalName')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Hospital name must be between 2 and 100 characters'),
  body('department')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Department must be between 2 and 50 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  body('tags')
    .optional()
    .isString()
    .withMessage('Tags must be a comma-separated string')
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
  query('reportType')
    .optional()
    .isIn(['blood_test', 'urine_test', 'x_ray', 'mri', 'ct_scan', 'ultrasound', 'ecg', 'prescription', 'discharge_summary', 'other'])
    .withMessage('Invalid report type'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'reportDate', 'fileName', 'reportType'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc')
];

// @route   POST /api/files/upload
// @desc    Upload medical report
// @access  Public (for testing purposes)
router.post('/upload', uploadSingle, validateFile, uploadValidation, uploadFile);

// @route   GET /api/files/download/:id
// @desc    Download file
// @access  Public
router.get('/download/:id', downloadFile);

// Apply protection to remaining routes
router.use(protect);

// @route   GET /api/files
// @desc    Get all user files with filtering and pagination
// @access  Private
router.get('/', queryValidation, getFiles);

// @route   GET /api/files/:id
// @desc    Get single file with AI insights
// @access  Private
router.get('/:id', getFile);

// @route   PUT /api/files/:id
// @desc    Update file metadata
// @access  Private
router.put('/:id', updateValidation, updateFile);

// @route   DELETE /api/files/:id
// @desc    Delete file
// @access  Private
router.delete('/:id', deleteFile);

// @route   PATCH /api/files/:id/archive
// @desc    Archive/Unarchive file
// @access  Private
router.patch('/:id/archive', toggleArchive);

module.exports = router;