import React, { useState, useEffect } from 'react';
import { tourService } from './tourService';
import TourCard from './components/TourCard';
import { Search, MapPin, Map, BadgePercent, ShieldCheck, Headphones, Wallet } from 'lucide-react';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1528127269322-539801943592?w=1920&q=80';

const benefits = [
  { icon: BadgePercent, title: 'Giá tốt mỗi ngày', text: 'Ưu đãi tour hấp dẫn quanh năm' },
  { icon: ShieldCheck, title: 'Thanh toán an toàn', text: 'Bảo mật thông tin thẻ của bạn' },
  { icon: Wallet, title: 'Nhiều hình thức', text: 'Thanh toán linh hoạt, tiện lợi' },
  { icon: Headphones, title: 'Hỗ trợ 24/7', text: 'Luôn sẵn sàng hỗ trợ khách hàng' },
];

const popularDestinations = ['Đà Lạt', 'Phú Quốc', 'Hạ Long', 'Sapa', 'Hội An'];

const TourListPage = () => {
  const [tours, setTours] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchTours = async (query = '') => {
    setLoading(true);
    try {
      const res = query ? await tourService.searchTours(query) : await tourService.getAllTours();
      if (res.success && res.data) {
        setTours(res.data.tours || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTours();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTours(search);
  };

  const applyQuery = (q) => {
    setSearch(q);
    fetchTours(q);
  };

  return (
    <>
      {/* Hero */}
      <section className="hero" style={{ backgroundImage: `url(${HERO_IMAGE})` }}>
        <div className="hero-overlay" />
        <div className="container hero-inner">
          <h1 className="hero-title">Từ Đông Nam Á đến khắp Việt Nam, hành trình bắt đầu từ đây.</h1>

          <div className="search-card">
            <div className="search-tabs">
              <span className="search-tab active"><Map size={18} /> Tour Du Lịch</span>
            </div>

            <form onSubmit={handleSearchSubmit} className="search-form">
              <label className="search-field">
                <span className="search-label">Điểm đến, tên tour</span>
                <div className="search-input-wrap">
                  <MapPin size={18} color="#0194f3" />
                  <input
                    type="text"
                    placeholder="Bạn muốn đi đâu? (vd: Đà Lạt, Phú Quốc)"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </label>
              <button type="submit" className="search-btn" aria-label="Tìm kiếm">
                <Search size={22} />
              </button>
            </form>

            <div className="search-chips">
              <span>Phổ biến:</span>
              {popularDestinations.map((d) => (
                <button key={d} type="button" className="chip" onClick={() => applyQuery(d)}>{d}</button>
              ))}
              <button type="button" className="chip" onClick={() => applyQuery('')}>Tất cả</button>
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ paddingTop: '2rem' }}>
        {/* Benefits strip */}
        <div className="benefits">
          {benefits.map(({ icon: Icon, title, text }) => (
            <div key={title} className="benefit">
              <span className="benefit-icon"><Icon size={22} /></span>
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tour Grid */}
        <div className="section-head">
          <h2>{search ? `Kết quả cho “${search}”` : 'Tour nổi bật dành cho bạn'}</h2>
          <span>{tours.length} tour</span>
        </div>

        {loading ? (
          <p className="empty-text">Đang tải tour...</p>
        ) : tours.length === 0 ? (
          <p className="empty-text">Không tìm thấy tour phù hợp.</p>
        ) : (
          <div className="tour-grid">
            {tours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default TourListPage;
