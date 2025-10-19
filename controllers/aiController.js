const AiInsight = require('../models/AiInsight');
const File = require('../models/File');
const Vitals = require('../models/Vitals');
const { generateHealthSummary, askHealthQuestion } = require('../services/geminiService');
const { validationResult } = require('express-validator');

// @desc    Get AI insights for a specific file
// @route   GET /api/ai/insights/:fileId
// @access  Private
const getFileInsights = async (req, res) => {
  try {
    const { fileId } = req.params;

    // Check if file belongs to user
    const file = await File.findOne({
      _id: fileId,
      user: req.user._id
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
        messageUrdu: 'File nahi mili'
      });
    }

    const aiInsight = await AiInsight.findOne({ file: fileId })
      .populate('file', 'fileName originalName reportType reportDate doctorName hospitalName');

    if (!aiInsight) {
      return res.status(404).json({
        success: false,
        message: 'AI insights not found for this file',
        messageUrdu: 'Is file ke liye AI insights nahi mile'
      });
    }

    res.status(200).json({
      success: true,
      message: 'AI insights retrieved successfully',
      messageUrdu: 'AI insights safalta se mil gaye',
      data: {
        insights: {
          ...aiInsight.toJSON(),
          overallHealthStatus: aiInsight.overallHealthStatus
        }
      }
    });
  } catch (error) {
    console.error('Get file insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching AI insights',
      messageUrdu: 'AI insights lene mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all AI insights for user
// @route   GET /api/ai/insights
// @access  Private
const getAllInsights = async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const insights = await AiInsight.find({ user: req.user._id })
      .populate('file', 'fileName originalName reportType reportDate doctorName hospitalName')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await AiInsight.countDocuments({ user: req.user._id });

    // Add computed fields
    const insightsWithComputed = insights.map(insight => ({
      ...insight.toJSON(),
      overallHealthStatus: insight.overallHealthStatus
    }));

    res.status(200).json({
      success: true,
      message: 'AI insights retrieved successfully',
      messageUrdu: 'AI insights safalta se mil gaye',
      data: {
        insights: insightsWithComputed,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalInsights: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching AI insights',
      messageUrdu: 'AI insights lene mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Generate comprehensive health summary
// @route   POST /api/ai/health-summary
// @access  Private
const generateHealthSummaryReport = async (req, res) => {
  try {
    const { timeframe = 30, includeVitals = true, includeReports = true } = req.body;

    if (!includeVitals && !includeReports) {
      return res.status(400).json({
        success: false,
        message: 'At least one data source must be included',
        messageUrdu: 'Kam se kam ek data source zaroori hai'
      });
    }

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - timeframe);

    let recentReports = [];
    let recentVitals = [];

    // Get recent reports and their AI insights
    if (includeReports) {
      const files = await File.find({
        user: req.user._id,
        reportDate: { $gte: startDate, $lte: endDate },
        isProcessed: true
      }).sort({ reportDate: -1 }).limit(10);

      if (files.length > 0) {
        const fileIds = files.map(file => file._id);
        const insights = await AiInsight.find({
          file: { $in: fileIds }
        }).populate('file', 'fileName reportType reportDate doctorName');

        recentReports = insights;
      }
    }

    // Get recent vitals
    if (includeVitals) {
      recentVitals = await Vitals.getByDateRange(req.user._id, startDate, endDate);
    }

    if (recentReports.length === 0 && recentVitals.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No health data found for the specified timeframe',
        messageUrdu: 'Is time period mein koi health data nahi mila'
      });
    }

    // Generate AI summary
    const summaryResult = await generateHealthSummary(recentReports, recentVitals, {
      age: req.user.age,
      gender: req.user.gender,
      bloodGroup: req.user.bloodGroup,
      medicalHistory: req.user.medicalHistory
    });

    if (!summaryResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate health summary',
        messageUrdu: 'Health summary banane mein problem hui',
        error: summaryResult.error
      });
    }

    res.status(200).json({
      success: true,
      message: 'Health summary generated successfully',
      messageUrdu: 'Health summary safalta se ban gayi',
      data: {
        summary: summaryResult.data,
        metadata: {
          timeframe,
          reportsCount: recentReports.length,
          vitalsCount: recentVitals.length,
          generatedAt: new Date()
        }
      }
    });
  } catch (error) {
    console.error('Generate health summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating health summary',
      messageUrdu: 'Health summary banane mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Ask health-related question to AI
// @route   POST /api/ai/ask-question
// @access  Private
const askQuestion = async (req, res) => {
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

    const { question, includePersonalData = false } = req.body;

    let personalContext = null;

    if (includePersonalData) {
      // Get recent health data for context
      const recentFiles = await File.find({
        user: req.user._id,
        isProcessed: true
      }).sort({ reportDate: -1 }).limit(5);

      const recentVitals = await Vitals.find({
        user: req.user._id
      }).sort({ recordedAt: -1 }).limit(10);

      personalContext = {
        userInfo: {
          age: req.user.age,
          gender: req.user.gender,
          bloodGroup: req.user.bloodGroup,
          medicalHistory: req.user.medicalHistory
        },
        recentReports: recentFiles.length,
        recentVitals: recentVitals.length > 0 ? recentVitals[0] : null
      };
    }

    const answerResult = await askHealthQuestion(question, personalContext);

    if (!answerResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to get answer from AI',
        messageUrdu: 'AI se jawab lene mein problem hui',
        error: answerResult.error
      });
    }

    res.status(200).json({
      success: true,
      message: 'Question answered successfully',
      messageUrdu: 'Sawal ka jawab safalta se mil gaya',
      data: {
        question,
        answer: answerResult.data,
        timestamp: new Date(),
        includedPersonalData: includePersonalData
      }
    });
  } catch (error) {
    console.error('Ask question error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while processing question',
      messageUrdu: 'Sawal process karne mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update AI insight feedback
// @route   PATCH /api/ai/insights/:id/feedback
// @access  Private
const updateInsightFeedback = async (req, res) => {
  try {
    const { rating, feedback, isHelpful } = req.body;

    const insight = await AiInsight.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: 'AI insight not found',
        messageUrdu: 'AI insight nahi mili'
      });
    }

    const updateData = {};
    if (rating !== undefined) updateData['userFeedback.rating'] = rating;
    if (feedback !== undefined) updateData['userFeedback.feedback'] = feedback;
    if (isHelpful !== undefined) updateData['userFeedback.isHelpful'] = isHelpful;
    updateData['userFeedback.submittedAt'] = new Date();

    const updatedInsight = await AiInsight.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Feedback updated successfully',
      messageUrdu: 'Feedback safalta se update ho gaya',
      data: { insight: updatedInsight }
    });
  } catch (error) {
    console.error('Update insight feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating feedback',
      messageUrdu: 'Feedback update mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get insights by severity
// @route   GET /api/ai/insights/severity/:level
// @access  Private
const getInsightsBySeverity = async (req, res) => {
  try {
    const { level } = req.params;
    const validLevels = ['low', 'medium', 'high', 'critical'];

    if (!validLevels.includes(level)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid severity level',
        messageUrdu: 'Ghalat severity level'
      });
    }

    const insights = await AiInsight.getBySeverity(req.user._id, level);

    res.status(200).json({
      success: true,
      message: `Insights with ${level} severity retrieved successfully`,
      messageUrdu: `${level} severity ke insights safalta se mil gaye`,
      data: { insights }
    });
  } catch (error) {
    console.error('Get insights by severity error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching insights',
      messageUrdu: 'Insights lene mein server ki problem hai',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getFileInsights,
  getAllInsights,
  generateHealthSummaryReport,
  askQuestion,
  updateInsightFeedback,
  getInsightsBySeverity
};