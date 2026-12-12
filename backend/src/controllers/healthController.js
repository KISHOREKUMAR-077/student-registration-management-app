/**
 * @desc    Health check endpoint to verify the server is running
 * @route   GET /api/health
 * @access  Public
 */
const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    status: 'OK',
    message: 'Student Management REST API is running',
    timestamp: new Date().toISOString(),
  });
};

module.exports = {
  getHealth,
};
