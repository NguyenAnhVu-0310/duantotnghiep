import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Quan trọng để gửi cookie
});

export const cartAPI = {
  // Lấy giỏ hàng
  getCart: () => api.get('/cart'),
  
  // Thêm vào giỏ
  addToCart: (variantId: number, quantity: number) => 
    api.post('/cart/add', { variant_id: variantId, quantity }),
  
  // Cập nhật số lượng
  updateCart: (variantId: number, quantity: number) => 
    api.put('/cart/update', { variant_id: variantId, quantity }),
  
  // Xóa khỏi giỏ
  removeFromCart: (variantId: number) => 
    api.delete(`/cart/remove/${variantId}`),
};

export default api;