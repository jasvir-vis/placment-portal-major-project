const Practice = require('../models/Practice');

// @desc    Create practice material
// @route   POST /api/practice
// @access  Private/Admin
exports.createPractice = async (req, res, next) => {
  try {
    const practiceData = {
      ...req.body,
      addedBy: req.user._id
    };

    const practice = await Practice.create(practiceData);

    const populatedPractice = await Practice.findById(practice._id)
      .populate('addedBy', 'name');

    res.status(201).json({
      success: true,
      data: populatedPractice,
      message: 'Practice material created successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all practice materials
// @route   GET /api/practice
// @access  Public
exports.getAllPractice = async (req, res, next) => {
  try {
    const { type, difficulty, category, page = 1, limit = 10 } = req.query;

    // Build query
    const query = { isActive: true };
    if (type) query.type = type;
    if (difficulty) query.difficulty = difficulty;
    if (category) query.category = category;

    const practiceMaterials = await Practice.find(query)
      .populate('addedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Practice.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        practice: practiceMaterials,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      },
      message: 'Practice materials retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get practice material by ID
// @route   GET /api/practice/:id
// @access  Public
exports.getPracticeById = async (req, res, next) => {
  try {
    const practice = await Practice.findById(req.params.id)
      .populate('addedBy', 'name');

    if (!practice) {
      return res.status(404).json({
        success: false,
        message: 'Practice material not found'
      });
    }

    // Increment view count
    practice.views += 1;
    await practice.save();

    res.status(200).json({
      success: true,
      data: practice,
      message: 'Practice material retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update practice material
// @route   PUT /api/practice/:id
// @access  Private/Admin
exports.updatePractice = async (req, res, next) => {
  try {
    const practice = await Practice.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('addedBy', 'name');

    if (!practice) {
      return res.status(404).json({
        success: false,
        message: 'Practice material not found'
      });
    }

    res.status(200).json({
      success: true,
      data: practice,
      message: 'Practice material updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete practice material
// @route   DELETE /api/practice/:id
// @access  Private/Admin
exports.deletePractice = async (req, res, next) => {
  try {
    const practice = await Practice.findById(req.params.id);

    if (!practice) {
      return res.status(404).json({
        success: false,
        message: 'Practice material not found'
      });
    }

    await Practice.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Practice material deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get practice categories
// @route   GET /api/practice/categories
// @access  Public
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Practice.distinct('category', { isActive: true });

    res.status(200).json({
      success: true,
      data: categories,
      message: 'Categories retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get practice types
// @route   GET /api/practice/types
// @access  Public
exports.getTypes = async (req, res, next) => {
  try {
    const types = await Practice.distinct('type', { isActive: true });

    res.status(200).json({
      success: true,
      data: types,
      message: 'Types retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search practice materials
// @route   GET /api/practice/search
// @access  Public
exports.searchPractice = async (req, res, next) => {
  try {
    const { q, type, difficulty, category, page = 1, limit = 10 } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    // Build search query
    const query = {
      isActive: true,
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ]
    };

    if (type) query.type = type;
    if (difficulty) query.difficulty = difficulty;
    if (category) query.category = category;

    const practiceMaterials = await Practice.find(query)
      .populate('addedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Practice.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        practice: practiceMaterials,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      },
      message: 'Search results retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};
