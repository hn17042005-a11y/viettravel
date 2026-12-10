const analyticsService = require('../services/analytics.service');
const ApiResponse = require('../utils/ApiResponse');

class AnalyticsController {
  async getBusinessDashboard(req, res, next) {
    try {
      const data = await analyticsService.getBusinessDashboardData(req.query);
      return ApiResponse.success(res, data, 'Lấy dữ liệu phân tích kinh doanh thành công');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AnalyticsController();
