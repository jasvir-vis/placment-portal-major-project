const CompanyProfile = require('../models/CompanyProfile');

// @desc    Get company by ID (public endpoint)
// @route   GET /api/public/companies/:id
// @access  Public
const getCompanyById = async (req, res, next) => {
  try {
    console.log('Fetching company details for ID:', req.params.id);
    
    const company = await CompanyProfile.findById(req.params.id)
      .populate('userId', 'name email status');

    if (!company) {
      console.log('Company not found for ID:', req.params.id);
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    console.log('Company found:', company.companyName);
    
    // Return only public information
    const publicCompanyData = {
      _id: company._id,
      companyName: company.companyName,
      industry: company.industry,
      website: company.website,
      description: company.description,
      headquarters: company.headquarters,
      foundedYear: company.foundedYear,
      employeeCount: company.employeeCount,
      profileCompleted: company.profileCompleted,
      verified: company.verified
    };

    res.status(200).json({
      success: true,
      data: publicCompanyData,
      message: 'Company details retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching company details:', error);
    next(error);
  }
};

// @desc    Get all companies (public endpoint)
// @route   GET /api/public/companies
// @access  Public
const getAllCompanies = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, industry } = req.query;

    // Build query
    let query = { profileCompleted: true };
    
    if (search) {
      query.companyName = { $regex: search, $options: 'i' };
    }
    
    if (industry) {
      query.industry = industry;
    }

    const companies = await CompanyProfile.find(query)
      .populate('userId', 'name email status')
      .select('companyName industry headquarters foundedYear employeeCount verified')
      .sort({ companyName: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await CompanyProfile.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        companies,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      },
      message: 'Companies retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCompanyById,
  getAllCompanies
};
