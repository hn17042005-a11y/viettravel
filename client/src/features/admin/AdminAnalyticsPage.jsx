import React, { useState, useEffect, useMemo } from 'react';
import { analyticsService } from './analyticsService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import {
  TrendingUp,
  DollarSign,
  Calendar,
  Users,
  Compass,
  Star,
  RefreshCw,
  PieChart as PieIcon,
  BarChart2,
  Activity,
  Award,
  ArrowUpRight,
  Plane,
  Train,
  Bus,
  Filter,
  MapPin,
  Globe,
  RotateCcw
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#64748b'];

const STATUS_COLORS = {
  CONFIRMED: '#10b981',
  COMPLETED: '#2563eb',
  PENDING: '#f59e0b',
  CANCELLED: '#ef4444'
};

const AdminAnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [chartType, setChartType] = useState('area');
  const [timeFilter, setTimeFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [destinationFilter, setDestinationFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchData = async (overrides = {}) => {
    const params = {
      region: overrides.region ?? regionFilter,
      destination: overrides.destination ?? destinationFilter,
      status: overrides.status ?? statusFilter,
      period: overrides.period ?? timeFilter
    };

    if (!data) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    setError(null);
    try {
      const res = await analyticsService.getBusinessDashboard(params);
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu phân tích');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [regionFilter, destinationFilter, statusFilter, timeFilter]);

  const handleRegionChange = (newRegion) => {
    setRegionFilter(newRegion);
    setDestinationFilter('ALL');
  };

  const handleResetFilters = () => {
    setRegionFilter('ALL');
    setDestinationFilter('ALL');
    setStatusFilter('ALL');
    setTimeFilter('all');
  };

  const hasActiveFilters =
    regionFilter !== 'ALL' ||
    destinationFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    timeFilter !== 'all';

  const availableDestinations = useMemo(() => {
    const opts = data?.filterOptions;
    if (!opts) return [];
    if (regionFilter !== 'ALL' && opts.regionDestinations?.[regionFilter]) {
      return opts.regionDestinations[regionFilter].filter((d) =>
        opts.allDestinations.includes(d)
      );
    }
    return opts.allDestinations || [];
  }, [data, regionFilter]);

  const filteredMonthlyTrend = useMemo(() => {
    return data?.monthlyTrend || [];
  }, [data]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 1rem' }}>
        <RefreshCw size={36} className="spin" style={{ color: '#2563eb', marginBottom: '1rem' }} />
        <h3 style={{ fontSize: '1.25rem', color: '#0f172a' }}>Đang nạp và tổng hợp dữ liệu kinh doanh...</h3>
        <p style={{ color: '#64748b' }}>Hệ thống đang truy vấn và tính toán các chỉ số trực quan từ SQLite database.</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ padding: '2rem' }}>
        <Card padding="2rem">
          <h3 style={{ color: '#ef4444' }}>Không thể tải bảng điều khiển phân tích</h3>
          <p style={{ color: '#64748b', margin: '1rem 0' }}>{error}</p>
          <Button onClick={() => fetchData()}>Thử lại</Button>
        </Card>
      </div>
    );
  }

  const { kpi, categoryMix, transportBreakdown, topTours, destinations, bookingStatus, filterOptions } = data;

  return (
    <div style={{ paddingBottom: '3rem' }}>
      {/* 1. Header & Controls */}
      <div className="admin-page-head" style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '1.65rem' }}>
            <BarChart2 size={28} color="#2563eb" /> Trực Quan Hoá Kinh Doanh Toàn Diện
          </h1>
          <p style={{ color: '#64748b', marginTop: '0.25rem' }}>
            Phân tích chuyên sâu hệ sinh thái VietTravel: Tour du lịch kết hợp Vé máy bay & Phương tiện di chuyển
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', background: '#f1f5f9', borderRadius: '8px', padding: '3px' }}>
            <button
              onClick={() => setTimeFilter('all')}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.82rem',
                background: timeFilter === 'all' ? '#ffffff' : 'transparent',
                color: timeFilter === 'all' ? '#0f172a' : '#64748b',
                boxShadow: timeFilter === 'all' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              Cả năm 2026
            </button>
            <button
              onClick={() => setTimeFilter('h1')}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.82rem',
                background: timeFilter === 'h1' ? '#ffffff' : 'transparent',
                color: timeFilter === 'h1' ? '#0f172a' : '#64748b',
                boxShadow: timeFilter === 'h1' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              6 tháng đầu (T1-T6)
            </button>
            <button
              onClick={() => setTimeFilter('h2')}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.82rem',
                background: timeFilter === 'h2' ? '#ffffff' : 'transparent',
                color: timeFilter === 'h2' ? '#0f172a' : '#64748b',
                boxShadow: timeFilter === 'h2' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              Nửa cuối (T7-T11)
            </button>
          </div>

          <Button variant="outline" size="sm" onClick={() => fetchData()} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <RefreshCw size={14} className={refreshing ? 'spin' : ''} /> {refreshing ? 'Đang lọc...' : 'Làm mới'}
          </Button>
        </div>
      </div>

      {/* 1.5. Interactive Data Filter Bar (Khu vực / Vùng miền / Địa điểm / Trạng thái) */}
      <Card padding="1rem 1.25rem" style={{ marginBottom: '1.5rem', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>
            <Filter size={17} color="#2563eb" />
            <span>Bộ lọc dữ liệu:</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', flex: 1, alignItems: 'center' }}>
            {/* Lọc theo Vùng miền / Khu vực */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Globe size={15} color="#64748b" />
              <select
                value={regionFilter}
                onChange={(e) => handleRegionChange(e.target.value)}
                aria-label="Lọc theo vùng miền"
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: regionFilter !== 'ALL' ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#0f172a',
                  cursor: 'pointer'
                }}
              >
                <option value="ALL">Tất cả vùng miền</option>
                {(filterOptions?.regions || ['Miền Bắc', 'Miền Trung - Tây Nguyên', 'Miền Nam']).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {/* Lọc theo Địa điểm tham quan */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <MapPin size={15} color="#64748b" />
              <select
                value={destinationFilter}
                onChange={(e) => setDestinationFilter(e.target.value)}
                aria-label="Lọc theo địa điểm"
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: destinationFilter !== 'ALL' ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#0f172a',
                  cursor: 'pointer'
                }}
              >
                <option value="ALL">
                  {regionFilter !== 'ALL' ? `Tất cả địa điểm (${regionFilter})` : 'Tất cả địa điểm'}
                </option>
                {availableDestinations.map((dest) => (
                  <option key={dest} value={dest}>{dest}</option>
                ))}
              </select>
            </div>

            {/* Lọc theo Trạng thái đơn */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Activity size={15} color="#64748b" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Lọc theo trạng thái đơn"
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: statusFilter !== 'ALL' ? '1.5px solid #2563eb' : '1px solid #cbd5e1',
                  background: '#ffffff',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#0f172a',
                  cursor: 'pointer'
                }}
              >
                <option value="ALL">Tất cả trạng thái vé</option>
                <option value="CONFIRMED">Đã xác nhận (CONFIRMED)</option>
                <option value="COMPLETED">Hoàn thành (COMPLETED)</option>
                <option value="PENDING">Chờ duyệt (PENDING)</option>
                <option value="CANCELLED">Đã hủy (CANCELLED)</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #fecaca',
                  background: '#fef2f2',
                  color: '#dc2626',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <RotateCcw size={14} /> Xóa bộ lọc
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* 2. Key Performance Indicators (KPI Cards) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <Card padding="1.25rem">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>Doanh Thu Toàn Hệ Thống</span>
            <div style={{ background: '#dbeafe', color: '#1d4ed8', padding: '8px', borderRadius: '8px' }}>
              <DollarSign size={20} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
              {kpi.totalEcoRevenueMillion} <small style={{ fontSize: '1rem', fontWeight: 500 }}>triệu VNĐ</small>
            </div>
            <div style={{ color: '#10b981', fontSize: '0.8rem', marginTop: '0.25rem', fontWeight: 600 }}>
              Tour: {kpi.totalRevenueMillion} tr • Phương tiện: {kpi.totalTransportRevenueMillion} tr
            </div>
          </div>
        </Card>

        <Card padding="1.25rem">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>Vé Tour & Phương Tiện</span>
            <div style={{ background: '#dcfce7', color: '#15803d', padding: '8px', borderRadius: '8px' }}>
              <Calendar size={20} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
              {kpi.totalBookings + (kpi.totalTransportBookings || 0)} <small style={{ fontSize: '1rem', fontWeight: 500 }}>vé</small>
            </div>
            <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.25rem' }}>
              {kpi.totalBookings} vé tour • <strong>{kpi.totalTransportBookings || 0} vé máy bay/xe</strong>
            </div>
          </div>
        </Card>

        <Card padding="1.25rem">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>Hành Trình & Tuyến Đi</span>
            <div style={{ background: '#ffedd5', color: '#c2410c', padding: '8px', borderRadius: '8px' }}>
              <Plane size={20} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
              {kpi.activeTours + (kpi.totalRoutes || 0)} <small style={{ fontSize: '1rem', fontWeight: 500 }}>tuyến</small>
            </div>
            <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.25rem' }}>
              {kpi.activeTours} tour • {kpi.totalRoutes || 14} chuyến máy bay/xe
            </div>
          </div>
        </Card>

        <Card padding="1.25rem">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>Mức Độ Hài Lòng</span>
            <div style={{ background: '#f3e8ff', color: '#7e22ce', padding: '8px', borderRadius: '8px' }}>
              <Star size={20} />
            </div>
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              {kpi.averageRating} <span style={{ color: '#f59e0b', fontSize: '1.3rem' }}>★★★★★</span>
            </div>
            <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.25rem' }}>
              Đánh giá từ khách hàng thực tế
            </div>
          </div>
        </Card>
      </div>

      {/* 3. Main Chart: Monthly Revenue & Booking Trend */}
      <Card padding="1.5rem" style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={20} color="#2563eb" /> Xu Hướng Doanh Thu & Lượng Vé Theo Tháng (2026)
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '0.2rem' }}>
              Mối tương quan giữa doanh thu (triệu đồng) và lưu lượng đặt vé qua các tháng
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', background: '#f8fafc', padding: '4px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
            <button
              onClick={() => setChartType('area')}
              style={{
                padding: '4px 10px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.78rem',
                fontWeight: 600,
                background: chartType === 'area' ? '#2563eb' : 'transparent',
                color: chartType === 'area' ? '#ffffff' : '#64748b'
              }}
            >
              Vùng phủ (Area)
            </button>
            <button
              onClick={() => setChartType('line')}
              style={{
                padding: '4px 10px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.78rem',
                fontWeight: 600,
                background: chartType === 'line' ? '#2563eb' : 'transparent',
                color: chartType === 'line' ? '#ffffff' : '#64748b'
              }}
            >
              Đường nét (Line)
            </button>
            <button
              onClick={() => setChartType('bar')}
              style={{
                padding: '4px 10px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.78rem',
                fontWeight: 600,
                background: chartType === 'bar' ? '#2563eb' : 'transparent',
                color: chartType === 'bar' ? '#ffffff' : '#64748b'
              }}
            >
              Cột (Bar)
            </button>
          </div>
        </div>

        <div style={{ width: '100%', height: 320 }}>
          <ResponsiveContainer>
            {chartType === 'area' ? (
              <AreaChart data={filteredMonthlyTrend} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="monthLabel" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" stroke="#2563eb" tick={{ fontSize: 12 }} unit="M" />
                <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{ fontSize: 12 }} unit=" vé" />
                <Tooltip
                  formatter={(value, name) => [name === 'Doanh thu' ? `${value} triệu VNĐ` : `${value} vé`, name]}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0' }}
                />
                <Legend />
                <Area yAxisId="left" type="monotone" dataKey="revenueMillion" name="Doanh thu" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                <Line yAxisId="right" type="monotone" dataKey="total_bookings" name="Lượt vé đặt" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
              </AreaChart>
            ) : chartType === 'line' ? (
              <LineChart data={filteredMonthlyTrend} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="monthLabel" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" stroke="#2563eb" tick={{ fontSize: 12 }} unit="M" />
                <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{ fontSize: 12 }} unit=" vé" />
                <Tooltip
                  formatter={(value, name) => [name === 'Doanh thu' ? `${value} triệu VNĐ` : `${value} vé`, name]}
                />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="revenueMillion" name="Doanh thu" stroke="#2563eb" strokeWidth={3} dot={{ r: 5 }} />
                <Line yAxisId="right" type="monotone" dataKey="total_bookings" name="Lượt vé đặt" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            ) : (
              <BarChart data={filteredMonthlyTrend} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="monthLabel" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" stroke="#2563eb" tick={{ fontSize: 12 }} unit="M" />
                <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{ fontSize: 12 }} unit=" vé" />
                <Tooltip
                  formatter={(value, name) => [name === 'Doanh thu' ? `${value} triệu VNĐ` : `${value} vé`, name]}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="revenueMillion" name="Doanh thu" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="total_bookings" name="Lượt vé đặt" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </Card>

      {/* 4. NEW: Product Mix & Transport Category Breakdown */}
      {categoryMix && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.75rem', marginBottom: '1.75rem' }}>
          {/* Category Mix: Tours vs Transports */}
          <Card padding="1.5rem">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <PieIcon size={20} color="#2563eb" /> Cơ Cấu Doanh Thu: Tour vs Vé Phương Tiện
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '1.25rem' }}>
              Tỷ trọng đóng góp giữa mảng Tour Du Lịch và mảng Vé Máy Bay / Xe
            </p>

            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={categoryMix}
                    dataKey="revenue"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={4}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                    labelLine={false}
                  >
                    <Cell fill="#2563eb" />
                    <Cell fill="#10b981" />
                  </Pie>
                  <Tooltip formatter={(value, name) => [`${(value / 1000000).toFixed(1)} triệu VNĐ`, name]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Transport Breakdown: Flight, Train, Coach */}
          <Card padding="1.5rem">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <Plane size={20} color="#10b981" /> Phân Bổ Mảng Phương Tiện (Máy Bay, Tàu, Xe)
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '1.25rem' }}>
              Doanh số và số lượng vé phân bổ theo từng loại phương tiện
            </p>

            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={transportBreakdown} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="label" stroke="#0f172a" tick={{ fontSize: 12, fontWeight: 600 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} unit="M" />
                  <Tooltip formatter={(value, name) => [`${value} triệu VNĐ`, 'Doanh số']} />
                  <Bar dataKey="revenueMillion" name="Doanh số (triệu VNĐ)" fill="#10b981" radius={[6, 6, 0, 0]}>
                    <Cell fill="#0284c7" />
                    <Cell fill="#16a34a" />
                    <Cell fill="#ea580c" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {/* 5. Two-Column Layout: Top Tours & Destinations */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.75rem', marginBottom: '1.75rem' }}>
        <Card padding="1.5rem">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <Award size={20} color="#f59e0b" /> Top Tour Bán Chạy Nhất (Hero Tours)
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '1.25rem' }}>
            Xếp hạng theo số lượng vé đặt và doanh thu mang lại
          </p>

          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart layout="vertical" data={topTours} margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="destination" stroke="#0f172a" tick={{ fontSize: 12, fontWeight: 600 }} />
                <Tooltip formatter={(value, name, props) => [name === 'Số lượng đặt' ? `${value} vé` : props.payload.title, name]} />
                <Bar dataKey="booking_count" name="Số lượng đặt" fill="#3b82f6" radius={[0, 6, 6, 0]}>
                  {topTours.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="1.5rem">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <Compass size={20} color="#10b981" /> Cơ Cấu Thị Phần Điểm Đến Du Lịch
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '1.25rem' }}>
            Thị phần lượt khách phân bổ theo các vùng địa lý nổi tiếng
          </p>

          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={destinations}
                  dataKey="booking_count"
                  nameKey="destination"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={105}
                  paddingAngle={3}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  labelLine={false}
                >
                  {destinations.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value} vé đã đặt`, name]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* 6. Booking Status & Detailed Tour Performance */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.75rem', marginBottom: '1.75rem' }}>
        <Card padding="1.5rem">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <Activity size={20} color="#8b5cf6" /> Phân Bố Trạng Thái Đơn Đặt (Booking Status)
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '1.25rem' }}>
            Theo dõi tỷ lệ chuyển đổi, tỷ lệ hủy vé và các đơn hàng đang chờ
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
            {bookingStatus.map(st => {
              const color = STATUS_COLORS[st.status] || '#64748b';
              const labelMap = {
                CONFIRMED: 'Đã xác nhận & Thanh toán',
                COMPLETED: 'Chuyến đi hoàn thành',
                PENDING: 'Chờ duyệt / Giữ chỗ',
                CANCELLED: 'Đã hủy đơn'
              };
              return (
                <div key={st.status}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, color: '#0f172a' }}>
                      {labelMap[st.status] || st.status}
                    </span>
                    <span style={{ color: '#64748b' }}>
                      <strong>{st.count} vé</strong> ({st.percentage}%)
                    </span>
                  </div>
                  <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${st.percentage}%`,
                        backgroundColor: color,
                        borderRadius: '4px',
                        transition: 'width 0.5s ease-in-out'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card padding="1.5rem">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <Compass size={20} color="#2563eb" /> Hiệu Suất Tour Chi Tiết
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '1rem' }}>
            Bảng đối soát doanh số chi tiết theo từng sản phẩm du lịch
          </p>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
                  <th style={{ padding: '8px 4px' }}>Điểm đến</th>
                  <th style={{ padding: '8px 4px' }}>Đơn giá</th>
                  <th style={{ padding: '8px 4px' }}>Số vé</th>
                  <th style={{ padding: '8px 4px', textAlign: 'right' }}>Doanh số</th>
                </tr>
              </thead>
              <tbody>
                {topTours.map(t => (
                  <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 4px', fontWeight: 600, color: '#0f172a' }}>
                      {t.destination}
                    </td>
                    <td style={{ padding: '10px 4px', color: '#64748b' }}>
                      {t.price.toLocaleString('vi-VN')} đ
                    </td>
                    <td style={{ padding: '10px 4px' }}>
                      <span style={{ background: '#e0f2fe', color: '#0284c7', padding: '2px 8px', borderRadius: '12px', fontWeight: 600, fontSize: '0.78rem' }}>
                        {t.booking_count} vé
                      </span>
                    </td>
                    <td style={{ padding: '10px 4px', textAlign: 'right', fontWeight: 700, color: '#16a34a' }}>
                      {(t.total_revenue / 1000000).toFixed(1)} tr
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
