import React, { useState, useEffect } from 'react';
import { tourService } from '../tours/tourService';
import { Trash2, Plus, Edit3, X, Sparkles } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Input from '../../components/common/Input';
import { formatCurrency } from '../../utils/formatters';

const EMPTY_FORM = {
  title: '',
  destination: '',
  price: '',
  duration: '',
  description: '',
  image_url: '',
  is_secret: 0,
};

const AdminToursPage = () => {
  const [tours, setTours] = useState([]);
  const [msg, setMsg] = useState('');

  // Tour Form (Create / Edit) State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTourId, setEditingTourId] = useState(null);
  const [tourForm, setTourForm] = useState(EMPTY_FORM);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const loadTours = async () => {
    try {
      const res = await tourService.getAllTours();
      if (res.success && res.data) {
        setTours(res.data.tours || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadTours();
  }, []);

  // Delete tour (protected by RBAC on the backend in SECURE mode – OWASP #8)
  const handleDeleteTour = async (tourId) => {
    if (!window.confirm(`Xóa tour #${tourId}?`)) return;
    setMsg('');
    try {
      const res = await tourService.deleteTour(tourId);
      if (res.success) {
        setMsg(`✅ ${res.message}`);
        loadTours();
      }
    } catch (err) {
      setMsg(`❌ Lỗi: ${err.message}`);
    }
  };

  const openCreateForm = () => {
    setTourForm(EMPTY_FORM);
    setEditingTourId(null);
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditForm = (t) => {
    setTourForm({
      title: t.title || '',
      destination: t.destination || '',
      price: t.price || '',
      duration: t.duration || '',
      description: t.description || '',
      image_url: t.image_url || '',
      is_secret: t.is_secret || 0,
    });
    setEditingTourId(t.id);
    setFormError('');
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingTourId(null);
    setFormError('');
  };

  const handleFillSampleTour = () => {
    setTourForm({
      title: 'Du lịch Sa Pa 3N2Đ - Chinh phục đỉnh Fansipan hùng vĩ',
      destination: 'Sa Pa',
      price: 3800000,
      duration: '3 ngày 2 đêm',
      description: 'Trải nghiệm cáp treo Fansipan ngắm thung lũng Mường Hoa, tham quan bản Cát Cát thơ mộng, thưởng thức đặc sản lẩu cá hồi Tây Bắc.',
      image_url: 'https://images.unsplash.com/photo-1570535608479-2a297cf66429?w=800&auto=format&fit=crop',
      is_secret: 0,
    });
    setFormError('');
  };

  const handleTourFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      const payload = {
        title: tourForm.title,
        destination: tourForm.destination,
        price: Number(tourForm.price),
        duration: tourForm.duration,
        description: tourForm.description,
        image_url: tourForm.image_url,
        is_secret: Number(tourForm.is_secret),
      };

      if (editingTourId) {
        const res = await tourService.updateTour(editingTourId, payload);
        if (res.success) {
          setMsg(`✅ ${res.message || `Cập nhật tour #${editingTourId} thành công`}`);
          closeForm();
          loadTours();
        }
      } else {
        const res = await tourService.createTour(payload);
        if (res.success) {
          setMsg(`✅ ${res.message || 'Tạo mới tour thành công'}`);
          closeForm();
          loadTours();
        }
      }
    } catch (err) {
      setFormError(err.message || 'Lỗi khi lưu thông tin tour.');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Quản lý Tour</h1>
          <p>Thêm, chỉnh sửa và xóa các tour du lịch đang kinh doanh.</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={openCreateForm}>
          Thêm Tour Mới
        </Button>
      </div>

      {msg && (
        <div style={{ padding: '0.8rem 1.2rem', borderRadius: 8, background: '#fff', border: '1px solid #cbd5e1', marginBottom: '1.5rem', fontWeight: 600 }}>
          {msg}
        </div>
      )}

      {/* CREATE / EDIT TOUR FORM */}
      {isFormOpen && (
        <Card padding="1.4rem" style={{ marginBottom: '1.8rem', border: '2px solid #3b82f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {editingTourId ? <Edit3 size={18} /> : <Plus size={18} />}
              {editingTourId ? `Cập Nhật Thông Tin Tour #${editingTourId}` : 'Thêm Tour Du Lịch Mới'}
            </h4>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Đóng"
              style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: 4 }}
            >
              <X size={20} />
            </button>
          </div>

          {formError && (
            <div style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', padding: '0.75rem 1rem', borderRadius: 8, marginBottom: '1rem', fontSize: '0.85rem' }}>
              {formError}
            </div>
          )}

          <form onSubmit={handleTourFormSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.8rem' }}>
              <Input
                label="Tên Tour"
                value={tourForm.title}
                onChange={(e) => setTourForm({ ...tourForm, title: e.target.value })}
                placeholder="vd: Du lịch Phú Quốc 3N2Đ..."
                required
              />
              <Input
                label="Điểm Đến"
                value={tourForm.destination}
                onChange={(e) => setTourForm({ ...tourForm, destination: e.target.value })}
                placeholder="vd: Phú Quốc, Đà Lạt..."
                required
              />
              <Input
                label="Giá Tour (VNĐ)"
                type="number"
                value={tourForm.price}
                onChange={(e) => setTourForm({ ...tourForm, price: e.target.value })}
                placeholder="vd: 3500000"
                required
              />
              <Input
                label="Thời Lượng"
                value={tourForm.duration}
                onChange={(e) => setTourForm({ ...tourForm, duration: e.target.value })}
                placeholder="vd: 3 ngày 2 đêm"
                required
              />
            </div>

            <Input
              label="Đường dẫn ảnh đại diện (Image URL)"
              value={tourForm.image_url}
              onChange={(e) => setTourForm({ ...tourForm, image_url: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              helperText="Link ảnh online (Unsplash, CDN hoặc lưu trữ ngoài)"
            />

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                Mô Tả Lịch Trình Chuyến Đi
              </label>
              <textarea
                className="input-field"
                rows={3}
                value={tourForm.description}
                onChange={(e) => setTourForm({ ...tourForm, description: e.target.value })}
                placeholder="Chi tiết lịch trình, địa điểm tham quan, ẩm thực..."
                style={{ width: '100%', borderRadius: 8, padding: '0.65rem 0.9rem', fontSize: '0.88rem' }}
              />
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.88rem', cursor: 'pointer', fontWeight: 600, color: '#334155', marginBottom: '1.2rem' }}>
              <input
                type="checkbox"
                checked={tourForm.is_secret === 1}
                onChange={(e) => setTourForm({ ...tourForm, is_secret: e.target.checked ? 1 : 0 })}
                style={{ width: 16, height: 16, cursor: 'pointer' }}
              />
              <span>Tour nội bộ (không hiển thị trên trang khách hàng)</span>
            </label>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
              {!editingTourId && (
                <button
                  type="button"
                  onClick={handleFillSampleTour}
                  style={{ background: 'transparent', border: 'none', color: '#2563eb', fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 600 }}
                >
                  <Sparkles size={14} /> Điền tour Sa Pa mẫu
                </button>
              )}
              <div style={{ display: 'flex', gap: '0.6rem', marginLeft: 'auto' }}>
                <Button variant="outline" type="button" onClick={closeForm}>
                  Hủy Bỏ
                </Button>
                <Button variant="primary" type="submit" loading={formLoading}>
                  {editingTourId ? 'Lưu Thay Đổi' : 'Tạo Tour Mới'}
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* TOURS TABLE */}
      <Card padding="1.2rem">
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên Tour</th>
                <th>Điểm Đến</th>
                <th>Giá</th>
                <th>Hiển thị</th>
                <th style={{ textAlign: 'right' }}>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {tours.map((t) => (
                <tr key={t.id}>
                  <td style={{ fontWeight: 700 }}>#{t.id}</td>
                  <td style={{ fontWeight: 600, color: '#1e293b' }}>{t.title}</td>
                  <td>{t.destination}</td>
                  <td style={{ color: '#e11d48', fontWeight: 600 }}>{formatCurrency(t.price)}</td>
                  <td>
                    <Badge variant={t.is_secret === 1 ? 'secret' : 'info'}>
                      {t.is_secret === 1 ? 'Nội bộ' : 'Công khai'}
                    </Badge>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <Button variant="outline" onClick={() => openEditForm(t)} style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }} icon={Edit3}>
                        Sửa
                      </Button>
                      <Button variant="danger" onClick={() => handleDeleteTour(t.id)} style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }} icon={Trash2}>
                        Xóa
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
};

export default AdminToursPage;
