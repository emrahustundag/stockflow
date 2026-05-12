import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:5001/api' });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !window.location.pathname.startsWith('/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);

export const getDashboard = () => api.get('/dashboard');

export const getProducts = () => api.get('/products');
export const getLowStock = () => api.get('/products/low-stock');
export const createProduct = (d) => api.post('/products', d);
export const updateProduct = (id, d) => api.put(`/products/${id}`, d);
export const deleteProduct = (id) => api.delete(`/products/${id}`);

export const getCategories = () => api.get('/categories');
export const createCategory = (d) => api.post('/categories', d);
export const updateCategory = (id, d) => api.put(`/categories/${id}`, d);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

export const getSuppliers = () => api.get('/suppliers');
export const createSupplier = (d) => api.post('/suppliers', d);
export const updateSupplier = (id, d) => api.put(`/suppliers/${id}`, d);
export const deleteSupplier = (id) => api.delete(`/suppliers/${id}`);

export const getCustomers = () => api.get('/customers');
export const createCustomer = (d) => api.post('/customers', d);
export const updateCustomer = (id, d) => api.put(`/customers/${id}`, d);
export const deleteCustomer = (id) => api.delete(`/customers/${id}`);

export const getSales = () => api.get('/sales');
export const getSale = (id) => api.get(`/sales/${id}`);
export const createSale = (d) => api.post('/sales', d);

export const getPurchases = () => api.get('/purchases');
export const getPurchase = (id) => api.get(`/purchases/${id}`);
export const createPurchase = (d) => api.post('/purchases', d);

export const getMovements = (params) => api.get('/movements', { params });
export const createMovement = (d) => api.post('/movements', d);

export default api;
