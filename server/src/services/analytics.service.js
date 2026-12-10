const analyticsRepo = require('../repositories/analytics.repository');

const REGION_DESTINATIONS = {
  'Miền Bắc': ['Hạ Long', 'Sa Pa', 'Ninh Bình', 'Hà Giang'],
  'Miền Trung - Tây Nguyên': ['Đà Nẵng', 'Huế', 'Nha Trang', 'Quy Nhơn', 'Đà Lạt'],
  'Miền Nam': ['Phú Quốc', 'Côn Đảo', 'Cần Thơ']
};

class AnalyticsService {
  async getBusinessDashboardData(query = {}) {
    const { region = 'ALL', destination = 'ALL', status = 'ALL', period = 'all' } = query;

    let filterDestinations = null;
    if (destination && destination !== 'ALL') {
      filterDestinations = [destination];
    } else if (region && region !== 'ALL' && REGION_DESTINATIONS[region]) {
      filterDestinations = REGION_DESTINATIONS[region];
    }

    const filters = {
      destinations: filterDestinations,
      status,
      period
    };

    const [
      allDestinations,
      overview,
      transportOverview,
      transportBreakdownRaw,
      monthlyRaw,
      topTours,
      destinations,
      statusRaw,
      ratingsRaw
    ] = await Promise.all([
      analyticsRepo.getAllDestinations(),
      analyticsRepo.getOverviewKpi(filters),
      analyticsRepo.getTransportKpi(filters),
      analyticsRepo.getTransportTypeBreakdown(filters),
      analyticsRepo.getMonthlyRevenueTrend(filters),
      analyticsRepo.getTopTours(6, filters),
      analyticsRepo.getDestinationDistribution(filters),
      analyticsRepo.getStatusDistribution(filters),
      analyticsRepo.getRatingDistribution(filters)
    ]);

    // Format monthly trend data with readable labels
    const monthlyTrend = monthlyRaw.map(item => {
      const parts = item.month_key.split('-');
      const monthNum = parts[1];
      return {
        ...item,
        monthLabel: `Thg ${monthNum}/${parts[0].slice(2)}`,
        revenueMillion: Number((item.revenue / 1000000).toFixed(1)),
        lostRevenueMillion: Number((item.lost_revenue / 1000000).toFixed(1))
      };
    });

    // Calculate total bookings for status percentage
    const totalBookings = overview.total_bookings || 1;
    const bookingStatus = statusRaw.map(item => ({
      status: item.status,
      count: item.count,
      percentage: Number(((item.count / totalBookings) * 100).toFixed(1))
    }));

    // Format destination data
    const destinationStats = destinations.map(item => ({
      ...item,
      revenueMillion: Number((item.revenue / 1000000).toFixed(1))
    }));

    // Conversion rate
    const conversionRate = overview.total_bookings > 0
      ? Number(((overview.successful_bookings / overview.total_bookings) * 100).toFixed(1))
      : 0;

    // Transport category breakdown
    const typeLabelMap = {
      FLIGHT: 'Vé Máy Bay',
      TRAIN: 'Tàu Hỏa',
      COACH: 'Xe Limousine'
    };

    const transportBreakdown = transportBreakdownRaw.map(t => ({
      type: t.type,
      label: typeLabelMap[t.type] || t.type,
      booking_count: t.booking_count,
      revenue: t.total_revenue,
      revenueMillion: Number((t.total_revenue / 1000000).toFixed(1))
    }));

    // Product Category Mix (Tours vs Transports)
    const tourRevenue = overview.total_revenue || 0;
    const transportRevenue = transportOverview.transport_revenue || 0;
    const totalEcoRevenue = tourRevenue + transportRevenue;

    const categoryMix = [
      {
        category: 'Tour Du Lịch',
        revenue: tourRevenue,
        revenueMillion: Number((tourRevenue / 1000000).toFixed(1)),
        bookings: overview.total_bookings,
        percentage: totalEcoRevenue > 0 ? Number(((tourRevenue / totalEcoRevenue) * 100).toFixed(1)) : 100
      },
      {
        category: 'Vé Máy Bay & Xe',
        revenue: transportRevenue,
        revenueMillion: Number((transportRevenue / 1000000).toFixed(1)),
        bookings: transportOverview.total_transport_bookings,
        percentage: totalEcoRevenue > 0 ? Number(((transportRevenue / totalEcoRevenue) * 100).toFixed(1)) : 0
      }
    ];

    return {
      filterOptions: {
        regions: Object.keys(REGION_DESTINATIONS),
        regionDestinations: REGION_DESTINATIONS,
        allDestinations
      },
      appliedFilters: { region, destination, status, period },
      kpi: {
        totalRevenue: tourRevenue,
        totalRevenueMillion: Number((tourRevenue / 1000000).toFixed(1)),
        totalTransportRevenue: transportRevenue,
        totalTransportRevenueMillion: Number((transportRevenue / 1000000).toFixed(1)),
        totalEcoRevenueMillion: Number((totalEcoRevenue / 1000000).toFixed(1)),
        totalBookings: overview.total_bookings,
        totalTransportBookings: transportOverview.total_transport_bookings,
        successfulBookings: overview.successful_bookings,
        cancelledBookings: overview.cancelled_bookings,
        pendingBookings: overview.pending_bookings,
        conversionRate,
        totalCustomers: overview.total_customers,
        activeTours: overview.active_tours,
        totalRoutes: transportOverview.total_routes,
        averageRating: overview.average_rating || 5.0
      },
      categoryMix,
      transportBreakdown,
      monthlyTrend,
      topTours,
      destinations: destinationStats,
      bookingStatus,
      ratings: ratingsRaw
    };
  }
}

module.exports = new AnalyticsService();
