const Vitals = require('../models/Vitals');
const { validationResult } = require('express-validator');

// @desc    Add new vitals entry
// @route   POST /api/vitals
// @access  Private
const addVitals = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        messageUrdu: 'Data mein kami hai',
        errors: errors.array()
      });
    }

    const vitalsData = {
      user: req.user._id,
      ...req.body
    };

    // Ensure recordedAt is set
    if (!vitalsData.recordedAt) {
      vitalsData.recordedAt = new Date();
    }

    const vitals = await Vitals.create(vitalsData);

    res.status(201).json({
      success: true,
      message: 'Vitals added successfully',
      messageUrdu: 'Vitals safalta se add ho gaye',
      data: {
        vitals: {
          ...vitals.toJSON(),
          bmi: vitals.bmi,
          bloodPressureCategory: vitals.bloodPressureCategory,
          normalRanges: vitals.checkNormalRanges()
        }
      }
    });
  } catch (error) {
    console.error('Add vitals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding vitals',
      messageUrdu: 'Vitals add karne mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get user vitals with filtering and pagination
// @route   GET /api/vitals
// @access  Private
const getVitals = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      startDate, 
      endDate, 
      vitalType,
      sortBy = 'recordedAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { user: req.user._id };

    // Date range filter
    if (startDate || endDate) {
      query.recordedAt = {};
      if (startDate) query.recordedAt.$gte = new Date(startDate);
      if (endDate) query.recordedAt.$lte = new Date(endDate);
    }

    // Vital type filter (check if specific vital exists)
    if (vitalType) {
      switch (vitalType) {
        case 'bloodPressure':
          query.$or = [
            { 'bloodPressure.systolic': { $exists: true } },
            { 'bloodPressure.diastolic': { $exists: true } }
          ];
          break;
        case 'bloodSugar':
          query.$or = [
            { 'bloodSugar.fasting': { $exists: true } },
            { 'bloodSugar.random': { $exists: true } },
            { 'bloodSugar.postMeal': { $exists: true } }
          ];
          break;
        case 'weight':
          query['weight.value'] = { $exists: true };
          break;
        case 'height':
          query['height.value'] = { $exists: true };
          break;
        case 'temperature':
          query['temperature.value'] = { $exists: true };
          break;
        case 'heartRate':
          query['heartRate.value'] = { $exists: true };
          break;
        case 'oxygenSaturation':
          query['oxygenSaturation.value'] = { $exists: true };
          break;
        case 'cholesterol':
          query.$or = [
            { 'cholesterol.total': { $exists: true } },
            { 'cholesterol.ldl': { $exists: true } },
            { 'cholesterol.hdl': { $exists: true } },
            { 'cholesterol.triglycerides': { $exists: true } }
          ];
          break;
      }
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const vitals = await Vitals.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Vitals.countDocuments(query);

    // Add computed fields to each vital
    const vitalsWithComputed = vitals.map(vital => ({
      ...vital.toJSON(),
      bmi: vital.bmi,
      bloodPressureCategory: vital.bloodPressureCategory,
      normalRanges: vital.checkNormalRanges()
    }));

    res.status(200).json({
      success: true,
      message: 'Vitals retrieved successfully',
      messageUrdu: 'Vitals safalta se mil gaye',
      data: {
        vitals: vitalsWithComputed,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalEntries: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get vitals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching vitals',
      messageUrdu: 'Vitals lene mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single vital entry
// @route   GET /api/vitals/:id
// @access  Private
const getVital = async (req, res) => {
  try {
    const vital = await Vitals.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!vital) {
      return res.status(404).json({
        success: false,
        message: 'Vital entry not found',
        messageUrdu: 'Vital entry nahi mili'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Vital retrieved successfully',
      messageUrdu: 'Vital safalta se mil gayi',
      data: {
        vital: {
          ...vital.toJSON(),
          bmi: vital.bmi,
          bloodPressureCategory: vital.bloodPressureCategory,
          normalRanges: vital.checkNormalRanges()
        }
      }
    });
  } catch (error) {
    console.error('Get vital error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching vital',
      messageUrdu: 'Vital lene mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update vital entry
// @route   PUT /api/vitals/:id
// @access  Private
const updateVital = async (req, res) => {
  try {
    const vital = await Vitals.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!vital) {
      return res.status(404).json({
        success: false,
        message: 'Vital entry not found',
        messageUrdu: 'Vital entry nahi mili'
      });
    }

    const updatedVital = await Vitals.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Vital updated successfully',
      messageUrdu: 'Vital safalta se update ho gayi',
      data: {
        vital: {
          ...updatedVital.toJSON(),
          bmi: updatedVital.bmi,
          bloodPressureCategory: updatedVital.bloodPressureCategory,
          normalRanges: updatedVital.checkNormalRanges()
        }
      }
    });
  } catch (error) {
    console.error('Update vital error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating vital',
      messageUrdu: 'Vital update mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete vital entry
// @route   DELETE /api/vitals/:id
// @access  Private
const deleteVital = async (req, res) => {
  try {
    const vital = await Vitals.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!vital) {
      return res.status(404).json({
        success: false,
        message: 'Vital entry not found',
        messageUrdu: 'Vital entry nahi mili'
      });
    }

    await Vitals.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Vital deleted successfully',
      messageUrdu: 'Vital safalta se delete ho gayi'
    });
  } catch (error) {
    console.error('Delete vital error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting vital',
      messageUrdu: 'Vital delete mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get latest vitals for dashboard
// @route   GET /api/vitals/latest
// @access  Private
const getLatestVitals = async (req, res) => {
  try {
    const latestVitals = await Vitals.getLatestVitals(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Latest vitals retrieved successfully',
      messageUrdu: 'Latest vitals safalta se mil gaye',
      data: { latestVitals }
    });
  } catch (error) {
    console.error('Get latest vitals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching latest vitals',
      messageUrdu: 'Latest vitals lene mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get vitals trends
// @route   GET /api/vitals/trends
// @access  Private
const getVitalsTrends = async (req, res) => {
  try {
    const { vitalType, days = 30 } = req.query;

    if (!vitalType) {
      return res.status(400).json({
        success: false,
        message: 'Vital type is required',
        messageUrdu: 'Vital type zaroori hai'
      });
    }

    const trends = await Vitals.getTrends(req.user._id, vitalType, parseInt(days));

    res.status(200).json({
      success: true,
      message: 'Vitals trends retrieved successfully',
      messageUrdu: 'Vitals trends safalta se mil gaye',
      data: { trends }
    });
  } catch (error) {
    console.error('Get vitals trends error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching vitals trends',
      messageUrdu: 'Vitals trends lene mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get vitals by date range
// @route   GET /api/vitals/range
// @access  Private
const getVitalsByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required',
        messageUrdu: 'Start date aur end date zaroori hain'
      });
    }

    const vitals = await Vitals.getByDateRange(
      req.user._id,
      new Date(startDate),
      new Date(endDate)
    );

    // Add computed fields to each vital
    const vitalsWithComputed = vitals.map(vital => ({
      ...vital.toJSON(),
      bmi: vital.bmi,
      bloodPressureCategory: vital.bloodPressureCategory,
      normalRanges: vital.checkNormalRanges()
    }));

    res.status(200).json({
      success: true,
      message: 'Vitals retrieved successfully',
      messageUrdu: 'Vitals safalta se mil gaye',
      data: { vitals: vitalsWithComputed }
    });
  } catch (error) {
    console.error('Get vitals by date range error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching vitals',
      messageUrdu: 'Vitals lene mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  addVitals,
  getVitals,
  getVital,
  updateVital,
  deleteVital,
  getLatestVitals,
  getVitalsTrends,
  getVitalsByDateRange
};