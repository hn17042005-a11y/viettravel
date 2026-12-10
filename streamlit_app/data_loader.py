"""
Module: data_loader.py
Nhiệm vụ: Trích xuất, làm sạch, biến đổi dữ liệu (ETL) từ SQLite Database
bằng Pandas và NumPy phục vụ trực quan hóa trên Streamlit.
"""

import sqlite3
import os
import pandas as pd
import numpy as np

# Đường dẫn tương đối đến file database SQLite của dự án
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(CURRENT_DIR)
DB_PATH = os.path.join(PROJECT_ROOT, "server", "database", "travel.db")
DATA_EXPORT_DIR = os.path.join(CURRENT_DIR, "data")


def get_db_connection():
    """Tạo kết nối an toàn đến SQLite database"""
    if not os.path.exists(DB_PATH):
        raise FileNotFoundError(f"Không tìm thấy file CSDL tại: {DB_PATH}")
    return sqlite3.connect(DB_PATH)


def load_and_process_tour_data():
    """
    Trích xuất và làm sạch dữ liệu Tour Du Lịch & Lượt đặt vé (Bookings)
    Sử dụng Pandas & NumPy để biến đổi các đặc trưng (Feature Engineering).
    """
    conn = get_db_connection()
    query = """
        SELECT 
            b.id AS booking_id,
            b.user_id,
            b.tour_id,
            b.booking_date,
            b.status,
            b.credit_card,
            b.notes,
            t.title AS tour_title,
            t.destination,
            t.price,
            t.duration,
            u.full_name AS customer_name,
            u.phone
        FROM bookings b
        JOIN tours t ON b.tour_id = t.id
        JOIN users u ON b.user_id = u.id
    """
    df = pd.read_sql_query(query, conn)
    conn.close()

    # 1. Chuyển đổi định dạng thời gian
    df["booking_date"] = pd.to_datetime(df["booking_date"])
    df["year"] = df["booking_date"].dt.year
    df["month"] = df["booking_date"].dt.month
    df["month_key"] = df["booking_date"].dt.strftime("%Y-%m")
    df["month_label"] = df["month"].apply(lambda m: f"Tháng {m:02d}")
    df["day_of_week"] = df["booking_date"].dt.day_name()
    df["quarter"] = df["booking_date"].dt.to_period("Q").astype(str)

    # 2. Xử lý doanh thu thực tế (Revenue Calculation with NumPy)
    # Chỉ tính doanh thu cho các vé CONFIRMED hoặc COMPLETED
    df["is_successful"] = df["status"].isin(["CONFIRMED", "COMPLETED"])
    df["revenue"] = np.where(df["is_successful"], df["price"], 0)
    df["revenue_million"] = df["revenue"] / 1_000_000
    df["price_million"] = df["price"] / 1_000_000

    # 3. Phân vùng địa lý du lịch Việt Nam
    mien_bac = ["Hạ Long", "Sa Pa", "Ninh Bình", "Hà Giang"]
    mien_trung = ["Đà Nẵng", "Huế", "Nha Trang", "Quy Nhơn", "Đà Lạt"]
    mien_nam = ["Phú Quốc", "Côn Đảo", "Cần Thơ"]

    def map_region(dest):
        if dest in mien_bac:
            return "Miền Bắc"
        elif dest in mien_trung:
            return "Miền Trung - Tây Nguyên"
        elif dest in mien_nam:
            return "Miền Nam"
        return "Khác"

    df["region"] = df["destination"].apply(map_region)

    # Xuất file CSV dự phòng để nộp kèm bài tập nếu giảng viên yêu cầu
    os.makedirs(DATA_EXPORT_DIR, exist_ok=True)
    csv_path = os.path.join(DATA_EXPORT_DIR, "dulich_vietnam.csv")
    df.to_csv(csv_path, index=False, encoding="utf-8-sig")

    return df


def load_and_process_transport_data():
    """
    Trích xuất và làm sạch dữ liệu Vé Máy Bay & Phương Tiện Di Chuyển
    """
    conn = get_db_connection()
    query = """
        SELECT 
            tb.id AS booking_id,
            tb.user_id,
            tb.transport_id,
            tb.passenger_name,
            tb.passenger_id_card,
            tb.seat_number,
            tb.booking_date,
            tb.status,
            tb.total_price,
            t.type AS transport_type,
            t.operator,
            t.code AS trip_code,
            t.origin,
            t.destination,
            t.departure_time,
            t.arrival_time,
            t.duration,
            t.cabin_class
        FROM transport_bookings tb
        JOIN transports t ON tb.transport_id = t.id
    """
    df = pd.read_sql_query(query, conn)
    conn.close()

    if df.empty:
        return df

    df["booking_date"] = pd.to_datetime(df["booking_date"])
    df["month"] = df["booking_date"].dt.month
    df["month_label"] = df["month"].apply(lambda m: f"Tháng {m:02d}")
    df["revenue_million"] = df["total_price"] / 1_000_000

    type_map = {
        "FLIGHT": "Vé Máy Bay",
        "TRAIN": "Tàu Hỏa",
        "COACH": "Xe Limousine"
    }
    df["transport_name"] = df["transport_type"].map(type_map).fillna(df["transport_type"])

    # Lưu file CSV
    csv_path = os.path.join(DATA_EXPORT_DIR, "phuong_tien_vietnam.csv")
    df.to_csv(csv_path, index=False, encoding="utf-8-sig")

    return df


def load_review_data():
    """
    Trích xuất dữ liệu đánh giá và sự hài lòng của khách hàng
    """
    conn = get_db_connection()
    query = """
        SELECT 
            r.id AS review_id,
            r.tour_id,
            t.title AS tour_title,
            t.destination,
            r.author_name,
            r.rating,
            r.comment,
            r.created_at
        FROM reviews r
        JOIN tours t ON r.tour_id = t.id
    """
    df = pd.read_sql_query(query, conn)
    conn.close()

    df["created_at"] = pd.to_datetime(df["created_at"])
    return df


if __name__ == "__main__":
    print("Testing data loader...")
    tours_df = load_and_process_tour_data()
    print(f"Loaded {len(tours_df)} tour booking records successfully.")
    print("Sample columns:", tours_df.columns.tolist()[:8])
    print(f"Total Tour Revenue: {tours_df['revenue_million'].sum():.1f} Triệu VNĐ")

    trans_df = load_and_process_transport_data()
    print(f"Loaded {len(trans_df)} transport booking records successfully.")

    reviews_df = load_review_data()
    print(f"Loaded {len(reviews_df)} customer reviews.")
    print("ETL Data Loader Pipeline OK!")
