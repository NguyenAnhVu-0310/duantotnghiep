import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./Cart.css";

// ===== FIX: THỐNG NHẤT DOMAIN =====
// Dùng localhost thay vì 127.0.0.1
const API_BASE = "http://localhost:8000/api";

// Tạo axios instance với config đầy đủ
const axiosInstance = axios.create({
  baseURL: API_BASE,
  withCredentials: true, // ← GỬI COOKIE
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

// Thêm interceptor để log request (debug)
axiosInstance.interceptors.request.use(
  (config) => {
    console.log('🚀 Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Thêm interceptor để log response (debug)
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('✅ Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('❌ Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

import Frame65 from "../assets/images/Frame 65.png";
import vanchuyen from "../assets/images/vanchuyen.png";

interface CartItem {
  variant_id: number;
  product_name: string;
  model_name: string;
  sku: string;
  price: number;
  quantity: number;
  ram_name: string | null;
  ram_value: string | null;
  storage_name: string | null;
  storage_value: string | null;
  warranty_months: number;
  image_url?: string;
}

interface CartData {
  items: CartItem[];
  total_items: number;
  total_price: number;
  is_empty: boolean;
}

const Cart = () => {
  const [cart, setCart] = useState<CartData>({
    items: [],
    total_items: 0,
    total_price: 0,
    is_empty: true,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingItem, setUpdatingItem] = useState<number | null>(null);

  // Lấy giỏ hàng từ API
  const fetchCart = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Thử lấy CSRF token trước (nếu backend yêu cầu)
      try {
        await axiosInstance.get('/csrf-cookie');
      } catch (e) {
        console.log('CSRF cookie not required or already set');
      }
      
      const res = await axiosInstance.get("/cart/");
      
      console.log("📦 Cart Response:", res.data);
      
      if (res.data.success && res.data.data) {
        const cartData = res.data.data;
        const items = Array.isArray(cartData.items) ? cartData.items : [];
        
        setCart({
          items: items,
          total_items: cartData.total_items || 0,
          total_price: cartData.total_price || 0,
          is_empty: cartData.is_empty !== undefined ? cartData.is_empty : (items.length === 0),
        });
      } else {
        setCart({
          items: [],
          total_items: 0,
          total_price: 0,
          is_empty: true,
        });
      }
    } catch (err: any) {
      console.error("❌ Lỗi fetch cart:", err);
      setError(err.response?.data?.message || "Không thể tải giỏ hàng");
      setCart({
        items: [],
        total_items: 0,
        total_price: 0,
        is_empty: true,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Cập nhật số lượng
  const updateQuantity = async (variantId: number, quantity: number) => {
    if (quantity < 1) return;

    try {
      setUpdatingItem(variantId);
      await axiosInstance.put(`/cart/${variantId}`, { quantity });
      await fetchCart();
    } catch (err: any) {
      alert(err.response?.data?.message || "Lỗi cập nhật số lượng");
      console.error("❌ Update quantity:", err);
    } finally {
      setUpdatingItem(null);
    }
  };

  // Xóa sản phẩm
  const removeItem = async (variantId: number) => {
    if (!confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;

    try {
      setUpdatingItem(variantId);
      await axiosInstance.delete(`/cart/${variantId}`);
      await fetchCart();
    } catch (err: any) {
      alert(err.response?.data?.message || "Lỗi xóa sản phẩm");
      console.error("❌ Remove item:", err);
    } finally {
      setUpdatingItem(null);
    }
  };

  // Format giá
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN").format(price) + " ₫";
  };

  if (loading) {
    return (
      <>
        <header className="main-header">
          <div className="container header-inner">
            <Link to="/">
              <div className="logo">
                <img src={Frame65} alt="T&T Center" />
              </div>
            </Link>
          </div>
        </header>
        <section className="section-body">
          <div className="cart-container">
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Đang tải giỏ hàng...</p>
            </div>
          </div>
        </section>
      </>
    );
  }

  if (error) {
    return (
      <>
        <header className="main-header">
          <div className="container header-inner">
            <Link to="/">
              <div className="logo">
                <img src={Frame65} alt="T&T Center" />
              </div>
            </Link>
          </div>
        </header>
        <section className="section-body">
          <div className="cart-container">
            <div className="error-state">
              <p className="error-message">{error}</p>
              <button onClick={fetchCart} className="btn-retry">
                Thử lại
              </button>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <header className="main-header">
        <div className="container header-inner">
          <Link to="/">
            <div className="logo">
              <img src={Frame65} alt="T&T Center" />
            </div>
          </Link>
          <nav className="header-nav">
            <a href="#" className="menu-btn">
              <i className="fa-solid fa-bars"></i> Danh mục
            </a>
            <a href="#" className="location-btn">
              <i className="fa-solid fa-location-dot"></i> Xem giá tại Hà Nội
            </a>
          </nav>
        </div>
      </header>

      <section className="section-body">
        <div className="cart-container">
          <h2>🛒 Giỏ hàng của bạn</h2>

          <div className="progress-bar">
            <div className="step active">
              <span className="step-number">1</span>
              <span className="step-text">Chọn sản phẩm</span>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <span className="step-text">Thông tin đặt hàng</span>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <span className="step-text">Hoàn tất đặt hàng</span>
            </div>
          </div>

          {!cart.items || cart.items.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon">🛒</div>
              <h3>Giỏ hàng trống</h3>
              <p>Chưa có sản phẩm nào trong giỏ hàng của bạn</p>
              <Link to="/" className="btn-primary">
                Tiếp tục mua sắm
              </Link>
            </div>
          ) : (
            <div className="cart-content">
              <div className="cart-items">
                {cart.items.map((item) => (
                  <div
                    key={item.variant_id}
                    className={`cart-item ${
                      updatingItem === item.variant_id ? "updating" : ""
                    }`}
                  >
                    {item.image_url && (
                      <div className="item-image">
                        <img src={item.image_url} alt={item.product_name} />
                      </div>
                    )}

                    <div className="item-info">
                      <h3>{item.product_name}</h3>
                      <p className="item-model">{item.model_name}</p>
                      
                      <div className="item-specs">
                        {item.ram_name && (
                          <span className="spec-badge">
                            RAM: {item.ram_name} ({item.ram_value})
                          </span>
                        )}
                        {item.storage_name && (
                          <span className="spec-badge">
                            {item.storage_name} ({item.storage_value})
                          </span>
                        )}
                      </div>

                      {item.warranty_months > 0 && (
                        <p className="warranty">
                          🛡️ Bảo hành: {item.warranty_months} tháng
                        </p>
                      )}

                      <p className="price">{formatPrice(item.price)}</p>

                      <div className="quantity-wrapper">
                        <span className="label">Số lượng:</span>
                        <div className="quantity">
                          <button
                            onClick={() =>
                              updateQuantity(item.variant_id, item.quantity - 1)
                            }
                            disabled={
                              item.quantity <= 1 ||
                              updatingItem === item.variant_id
                            }
                          >
                            -
                          </button>
                          <input
                            type="text"
                            value={item.quantity}
                            readOnly
                          />
                          <button
                            onClick={() =>
                              updateQuantity(item.variant_id, item.quantity + 1)
                            }
                            disabled={updatingItem === item.variant_id}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <p className="total">
                        Tổng: <strong>{formatPrice(item.price * item.quantity)}</strong>
                      </p>
                    </div>

                    <button
                      className="delete-btn"
                      onClick={() => removeItem(item.variant_id)}
                      disabled={updatingItem === item.variant_id}
                      title="Xóa sản phẩm"
                    >
                      {updatingItem === item.variant_id ? "⏳" : "🗑️"}
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <div className="summary-row">
                  <span>Số lượng sản phẩm:</span>
                  <span>{cart.total_items} sản phẩm</span>
                </div>
                <div className="summary-row">
                  <span>Tổng tiền tạm tính:</span>
                  <span className="price-value">
                    {formatPrice(cart.total_price)}
                  </span>
                </div>
                <div className="summary-total">
                  <span>Tổng tiền thanh toán:</span>
                  <span className="total-value">
                    {formatPrice(cart.total_price)}
                  </span>
                </div>

                <div className="cart-buttons">
                  <Link to="/checkcart" className="btn-primary">
                    Tiến hành đặt hàng
                  </Link>
                  <Link to="/" className="btn-secondary">
                    Chọn thêm sản phẩm khác
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <footer className="footer">
        <div className="footer-top">
          <div className="footer-column">
            <h3>Về T&T Center</h3>
            <p>Laptop chính hãng, giá tốt nhất</p>
          </div>
          <div className="footer-column">
            <h3>Phương thức thanh toán</h3>
            <div className="payment-icons">
              <img src="/images/visa.png" alt="Visa" />
            </div>
            <h3>Đơn vị vận chuyển</h3>
            <div className="shipping-icons">
              <img src={vanchuyen} alt="Vận chuyển" />
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Cart;