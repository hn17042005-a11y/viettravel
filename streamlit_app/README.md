# VN HỆ THỐNG PHÂN TÍCH VÀ TRỰC QUAN HÓA DỮ LIỆU DU LỊCH VIỆT NAM

> **Môn học:** Trực Quan Hóa Dữ Liệu (Data Visualization)  
> **Đề tài:** Phân tích và trực quan hóa dữ liệu du lịch Việt Nam  
> **Bộ công cụ (Tech Stack):** Python 3.12, Pandas, NumPy, Matplotlib, Seaborn, Streamlit

---

## 📌 1. Giới Thiệu Đồ Án
Ứng dụng được xây dựng theo đúng chuẩn yêu cầu đề cương môn học:
* Sử dụng **Python** làm ngôn ngữ xử lý chính.
* **Pandas & NumPy:** Thu thập, làm sạch dữ liệu, biến đổi đặc trưng thời gian (Feature Engineering: chuỗi thời gian, quý, tháng, tính doanh thu thực tế, thống kê mô tả trung vị, phân vị, độ lệch chuẩn).
* **Matplotlib & Seaborn:** Trực quan hóa dữ liệu đa dạng:
  * Biểu đồ đường & cột 2 trục tung (**Dual-Axis Plot**): Xu hướng doanh thu và lượng khách theo tháng.
  * Bản đồ nhiệt (**Heatmap**): Mật độ lượng khách theo Vùng miền x Thời gian.
  * Biểu đồ hộp (**Boxplot**): Phân bố mức giá vé tour theo từng vùng địa lý.
  * Biểu đồ phân bổ (**Donut/Pie Chart & Countplot**): Thị phần khách 3 miền và phân phối sao đánh giá.
* **Streamlit Framework:** Xây dựng Dashboard web app tương tác cao với bộ lọc đa chiều (Vùng miền, Điểm đến, Khoảng thời gian, Trạng thái vé) và nút xuất dữ liệu CSV.

---

## 🚀 2. Hướng Dẫn Khởi Chạy Ứng Dụng (Quick Start)

### Bước 1: Mở Terminal / PowerShell tại thư mục đồ án
```bash
cd d:\Users\Admin\CacMonHocKi1_2026\AnToanWeb
```

### Bước 2: Chạy ứng dụng Streamlit Dashboard
```bash
streamlit run streamlit_app/app.py
```

### Bước 3: Xem Dashboard trên trình duyệt
Ứng dụng sẽ tự động mở tại địa chỉ:
👉 **http://localhost:8501**

---

## 🗂️ 3. Cấu Trúc Thư Mục Phân Tích
```text
streamlit_app/
├── app.py              # File ứng dụng Dashboard chính (Streamlit + Matplotlib + Seaborn)
├── data_loader.py      # Module ETL: đọc CSDL SQLite, biến đổi đặc trưng bằng Pandas & NumPy
├── requirements.txt    # Danh sách thư viện cần thiết
├── README.md           # Hướng dẫn chi tiết
└── data/               # Thư mục chứa dữ liệu CSV xuất khẩu
    ├── dulich_vietnam.csv       # Dữ liệu tour & booking đã làm sạch
    └── phuong_tien_vietnam.csv   # Dữ liệu vé máy bay & phương tiện
```
