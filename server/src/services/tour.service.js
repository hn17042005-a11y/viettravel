const tourRepository = require('../repositories/tour.repository');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

class TourService {
  async getAllPublicTours() {
    return await tourRepository.findAllPublic();
  }

  async getTourById(id) {
    const tour = await tourRepository.findById(id);
    if (!tour) {
      throw ApiError.notFound(`Không tìm thấy tour du lịch với mã #${id}`);
    }
    return tour;
  }

  async searchTours({ query, isSecureMode }) {
    if (isSecureMode) {
      logger.info(`Searching tours (Secure Prepared Statement): query="${query}"`);
      return await tourRepository.searchSecure(query);
    } else {
      logger.security('SQL Injection', `Searching tours (Vulnerable Concatenation): query="${query}"`);
      return await tourRepository.searchVulnerable(query);
    }
  }

  async createTour(tourData) {
    if (!tourData.title || !tourData.destination || !tourData.price) {
      throw ApiError.badRequest('Vui lòng cung cấp đầy đủ tên tour, điểm đến và giá.');
    }
    const tourId = await tourRepository.create(tourData);
    logger.info(`Tour created successfully with ID: ${tourId}`);
    return { tourId };
  }

  async updateTour(id, tourData) {
    if (!tourData.title || !tourData.destination || !tourData.price) {
      throw ApiError.badRequest('Vui lòng cung cấp đầy đủ tên tour, điểm đến và giá.');
    }
    const updated = await tourRepository.updateById(id, tourData);
    if (!updated) {
      throw ApiError.notFound(`Không tìm thấy tour #${id} để cập nhật.`);
    }
    logger.info(`Tour #${id} updated successfully`);
    return { id, ...tourData };
  }

  async deleteTour(id) {
    const deleted = await tourRepository.deleteById(id);
    if (!deleted) {
      throw ApiError.notFound(`Tour #${id} không tồn tại hoặc đã bị xóa.`);
    }
    logger.info(`Tour #${id} deleted successfully`);
    return { id };
  }
}

module.exports = new TourService();
