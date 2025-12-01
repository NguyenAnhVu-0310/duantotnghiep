import Frame65 from "../assets/images/Frame 65.png";
import vanchuyen from "../assets/images/vanchuyen.png";
import bocongthuong from "../assets/images/bocongthuong.png";
import dmca from "../assets/images/dmca.png";
import zalo from "../assets/images/zalo.png";
import facebook from "../assets/images/facebook.png";
import tiktok from "../assets/images/tiktok.png";
import youtube from "../assets/images/youtub.png";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./Checkcart.css";

// API Config
const API_BASE = "http://localhost:8000/api";

interface CartItem {
  variant_id: number;
  product_name: string;
  model_name: string;
  price: number;
  quantity: number;
  ram_name: string | null;
  storage_name: string | null;
  image_url?: string;
}

interface CartData {
  items: CartItem[];
  total_items: number;
  total_price: number;
}

interface OrderFormData {
  full_name: string;
  phone: string;
  email: string;
  delivery_method: "store" | "home";
  store_id?: number;
  address?: string;
  note?: string;
  payment_method: "store" | "cod";
}

const Checkcart = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState<CartData | null>(null);
  const [formData, setFormData] = useState<OrderFormData>({
    full_name: "",
    phone: "",
    email: "",
    delivery_method: "store",
    payment_method: "store",
    note: "",
  });

  // Lấy thông tin giỏ hàng khi load trang
  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await fetch(`${API_BASE}/cart/`, {
        credentials: "include",
      });
      const data = await res.json();

      if (data.success) {
        setCart(data.data);
        
        // Nếu giỏ hàng rỗng, chuyển về trang cart
        if (data.data.is_empty || data.data.items.length === 0) {
          alert("Giỏ hàng trống! Vui lòng thêm sản phẩm trước.");
          navigate("/cart");
        }
      }
    } catch (err) {
      console.error("Lỗi lấy giỏ hàng:", err);
    }
  };

  // Xử lý thay đổi input
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Xử lý thay đổi radio button
  const handleRadioChange = (field: keyof OrderFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Xử lý thay đổi payment method
  const handlePaymentClick = (method: "store" | "cod") => {
    setFormData((prev) => ({ ...prev, payment_method: method }));
  };

  // Validate form
  const validateForm = (): boolean => {
    if (!formData.full_name.trim()) {
      alert("Vui lòng nhập họ và tên!");
      return false;
    }

    if (!formData.phone.trim()) {
      alert("Vui lòng nhập số điện thoại!");
      return false;
    }

    // Validate phone number (10-11 số)
    const phoneRegex = /^[0-9]{10,11}$/;
    if (!phoneRegex.test(formData.phone)) {
      alert("Số điện thoại không hợp lệ!");
      return false;
    }

    if (!formData.email.trim()) {
      alert("Vui lòng nhập email!");
      return false;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      alert("Email không hợp lệ!");
      return false;
    }

    if (formData.delivery_method === "home" && !formData.address?.trim()) {
      alert("Vui lòng nhập địa chỉ giao hàng!");
      return false;
    }

    return true;
  };

  // Xử lý submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (!cart || cart.items.length === 0) {
      alert("Giỏ hàng trống!");
      return;
    }

    try {
      setLoading(true);

      const orderData = {
        customer_name: formData.full_name,
        customer_phone: formData.phone,
        customer_email: formData.email,
        delivery_method: formData.delivery_method,
        store_id: formData.delivery_method === "store" ? Number(formData.store_id) : null,
        address: formData.delivery_method === "home" ? formData.address : null,
        note: formData.note || null,
        payment_method: formData.payment_method,
        total_amount: cart.total_price,
      };

      console.log("📦 Sending order data:", orderData);

      const res = await fetch(`${API_BASE}/orders/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify(orderData),
      });

      const data = await res.json();

      console.log("✅ Response:", data);

      if (data.success) {
        alert(`🎉 Đặt hàng thành công! Mã đơn hàng: ${data.data.order_code}`);
        
        // Chuyển đến trang xác nhận đơn hàng (nếu có)
        // navigate(`/order-success/${data.data.order_id}`);
        
        // Hoặc quay về trang chủ
        navigate("/");
      } else {
        alert(`❌ Lỗi: ${data.message}`);
      }
    } catch (err: any) {
      console.error("❌ Lỗi đặt hàng:", err);
      alert("Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  // Format giá
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN").format(price) + " ₫";
  };

  return (
    <>
      {/* MAIN HEADER */}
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

          <div className="search-box">
            <input type="text" placeholder="Nhập tên sản phẩm cần tìm..." />
            <button>
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>
          </div>

          <div className="header-actions">
            <Link to="/cart" className="cart-btn">
              <i className="fa-solid fa-cart-shopping"></i> Giỏ hàng
            </Link>
            <Link to="/Login" className="login-btn">
              <i className="fa-regular fa-user"></i> Đăng nhập
            </Link>
          </div>
        </div>
      </header>

      <section className="order-section">
        <div className="container-tt">
          <button className="back-btn" type="button">
            <Link to="/cart" className="return">
              ← Quay lại
            </Link>
          </button>

          <h2>🛒 Thông tin đặt hàng</h2>

          <div className="progress-bar mt-5">
            <div className="step">Chọn sản phẩm</div>
            <div className="step active">Thông tin đặt hàng</div>
            <div className="step">Hoàn tất đặt hàng</div>
          </div>

          {/* Hiển thị tóm tắt giỏ hàng */}
          {cart && cart.items.length > 0 && (
            <div className="order-summary">
              <h3>📦 Đơn hàng của bạn ({cart.total_items} sản phẩm)</h3>
              <div className="summary-items">
                {cart.items.map((item) => (
                  <div key={item.variant_id} className="summary-item">
                    <span className="item-name">
                      {item.product_name} - {item.model_name}
                    </span>
                    <span className="item-quantity">x{item.quantity}</span>
                    <span className="item-price">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="summary-total">
                <span>Tổng cộng:</span>
                <span className="total-price">{formatPrice(cart.total_price)}</span>
              </div>
            </div>
          )}

          <form className="order-form" onSubmit={handleSubmit}>
            <h3>Thông tin khách hàng</h3>
            <input
              type="text"
              name="full_name"
              placeholder="Họ và tên *"
              value={formData.full_name}
              onChange={handleInputChange}
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder="Số điện thoại * (VD: 0987654321)"
              value={formData.phone}
              onChange={handleInputChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email *"
              value={formData.email}
              onChange={handleInputChange}
              required
            />

            <h3>Chọn cách thức giao hàng</h3>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="delivery_method"
                  value="store"
                  checked={formData.delivery_method === "store"}
                  onChange={(e) => handleRadioChange("delivery_method", e.target.value)}
                />
                Nhận tại cửa hàng
              </label>
              <label>
                <input
                  type="radio"
                  name="delivery_method"
                  value="home"
                  checked={formData.delivery_method === "home"}
                  onChange={(e) => handleRadioChange("delivery_method", e.target.value)}
                />
                Giao hàng tận nơi
              </label>
            </div>

            {formData.delivery_method === "store" ? (
              <select
                name="store_id"
                value={formData.store_id || ""}
                onChange={handleInputChange}
                required
              >
                <option value="">Chọn địa chỉ cửa hàng để nhận</option>
                <option value="1">Chi nhánh 1 - Quận 1, TP.HCM</option>
                <option value="2">Chi nhánh 2 - Quận 7, TP.HCM</option>
                <option value="3">Chi nhánh 3 - Hà Nội</option>
              </select>
            ) : (
              <input
                type="text"
                name="address"
                placeholder="Địa chỉ giao hàng *"
                value={formData.address || ""}
                onChange={handleInputChange}
                required={formData.delivery_method === "home"}
              />
            )}

            <textarea
              name="note"
              placeholder="Yêu cầu khác (không bắt buộc)..."
              value={formData.note}
              onChange={handleInputChange}
            ></textarea>

            <h3>Hình thức thanh toán</h3>
            <div className="payment">
              <div
                className={`payment-box ${
                  formData.payment_method === "store" ? "active" : ""
                }`}
                onClick={() => handlePaymentClick("store")}
              >
                <img
                  src="https://cdn-icons-png.flaticon.com/512/1042/1042339.png"
                  alt="Thanh toán tại cửa hàng"
                />
                <p>Thanh toán tại cửa hàng</p>
              </div>
              <div
                className={`payment-box ${
                  formData.payment_method === "cod" ? "active" : ""
                }`}
                onClick={() => handlePaymentClick("cod")}
              >
                <img
                  src="https://cdn-icons-png.flaticon.com/512/764/764600.png"
                  alt="Thanh toán khi nhận hàng"
                />
                <p>Thanh toán khi nhận hàng (COD)</p>
              </div>
            </div>

            <div className="cart-buttons">
              <button
                className="btn-primary"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i> Đang xử lý...
                  </>
                ) : (
                  "Xác nhận đặt hàng"
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-top">
          <div className="footer-column">
            <h3>Về T&T Center</h3>
            <ul>
              <li>
                <a href="#">Về chúng tôi</a>
              </li>
              <li>
                <a href="#">Tuyển dụng</a>
              </li>
            </ul>
          </div>

          <div className="footer-column">
            <h3>Chính sách</h3>
            <ul>
              <li>
                <a href="#">Chính sách bảo hành</a>
              </li>
              <li>
                <a href="#">Chính sách bán hàng</a>
              </li>
              <li>
                <a href="#">Chính sách kiểm hàng</a>
              </li>
            </ul>
          </div>

          <div className="footer-column">
            <h3>Thông tin</h3>
            <ul>
              <li>
                <a href="#">Hệ thống cửa hàng</a>
              </li>
              <li>
                <a href="#">Hướng dẫn đặt hàng Online</a>
              </li>
              <li>
                <a href="#">Tin tức</a>
              </li>
            </ul>
          </div>

          <div className="footer-column">
            <h3>Tổng đài hỗ trợ và bảo hành</h3>
            <p>
              Hotline: <strong>0898.143.789</strong>
            </p>
            <p>
              Email:{" "}
              <a href="mailto:ttcentersale@gmail.com">ttcentersale@gmail.com</a>
            </p>
          </div>

          <div className="footer-column">
            <h3>Phương thức thanh toán</h3>
            <div className="payment-icons">
              <img src="/images/visa.png" alt="Visa" />
            </div>

            <h3>Đơn vị vận chuyển</h3>
            <div className="shipping-icons">
              <img src={vanchuyen} alt="GHN" />
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="social">
            <p>Liên kết mạng xã hội</p>
            <div className="social-icons">
              <a href="#">
                <img src={facebook} alt="Facebook" />
              </a>
              <a href="#">
                <img src={tiktok} alt="TikTok" />
              </a>
              <a href="#">
                <img src={youtube} alt="YouTube" />
              </a>
              <a href="#">
                <img src={zalo} alt="Zalo" />
              </a>
            </div>
          </div>
          <div className="certificates">
            <img src={bocongthuong} alt="Bộ Công Thương" />
            <img src={dmca} alt="DMCA" />
          </div>
        </div>
      </footer>
    </>
  );
};

export default Checkcart;