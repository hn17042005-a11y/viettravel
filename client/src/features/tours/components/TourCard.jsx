import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, EyeOff, Star } from 'lucide-react';
import Badge from '../../../components/common/Badge';
import { formatCurrency } from '../../../utils/formatters';

const TourCard = ({ tour }) => {
  return (
    <Link to={`/tours/${tour.id}`} className="tour-card">
      <div className="tour-card-img">
        <img
          src={tour.image_url || 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800'}
          alt={tour.title}
        />
        {tour.is_secret === 1 && (
          <Badge variant="secret" style={{ position: 'absolute', top: 10, left: 10 }}>
            <EyeOff size={13} /> NỘI BỘ VIP
          </Badge>
        )}
      </div>

      <div className="tour-card-body">
        <h3 className="tour-card-title">{tour.title}</h3>

        <div className="tour-card-meta">
          <MapPin size={14} /> {tour.destination}
        </div>

        <div className="tour-card-rating">
          <Star size={14} fill="#ffc107" color="#ffc107" /> <strong>4.8</strong>
          <span>/5 · Đánh giá tốt</span>
        </div>

        <p className="tour-card-desc">{tour.description}</p>

        <div className="tour-card-price">
          <span>Giá từ</span>
          <strong>{formatCurrency(tour.price)}</strong>
        </div>
      </div>
    </Link>
  );
};

export default TourCard;
