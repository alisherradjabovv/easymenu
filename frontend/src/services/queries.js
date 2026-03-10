import axios from "axios";
import imageCompression from "browser-image-compression";

// Kategoriya va ovqat rasmlari uchun - 800px
const compressImage = async (file) => {
  if (!file || !file.type?.startsWith('image/')) {
    return null;
  }

  const options = {
    maxSizeMB: 1,
    maxWidthOrHeight: 800,     // Kategoriya va ovqat rasmlari uchun 800px
    useWebWorker: true,
    fileType: file.type,
  };

  try {
    const compressedFile = await imageCompression(file, options);
    return compressedFile;
  } catch (error) {
    console.error("Rasm compress qilishda xato:", error);
    return file;
  }
};

// Restoran rasmlari uchun - 1920px (logo, header_image)
const compressImageLarge = async (file) => {
  if (!file || !file.type?.startsWith('image/')) {
    return null;
  }

  const options = {
    maxSizeMB: 10,             // Sifatni maksimal saqlash uchun 10MB (deyarli siqilmaydi)
    maxWidthOrHeight: 1920,    // Faqat o'lcham 1920px dan oshmasligi ta'minlanadi
    useWebWorker: true,
    fileType: file.type,
  };

  try {
    const compressedFile = await imageCompression(file, options);
    return compressedFile;
  } catch (error) {
    console.error("Rasm compress qilishda xato:", error);
    return file;
  }
};

// Faylni base64 ga o'tkazish
const toBase64Original = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

// Asosiy toBase64 funksiyasi - compress bilan (800px default)
const toBase64 = async (file) => {
  if (file && file.type?.startsWith('image/')) {
    const compressedFile = await compressImage(file);
    if (compressedFile) {
      return toBase64Original(compressedFile);
    }
  }
  return toBase64Original(file);
};

// Restoran rasmlari uchun toBase64 - 1920px
const toBase64Large = async (file) => {
  if (file && file.type?.startsWith('image/')) {
    const compressedFile = await compressImageLarge(file);
    if (compressedFile) {
      return toBase64Original(compressedFile);
    }
  }
  return toBase64Original(file);
};

const getFile = (fileInput) => {
  if (!fileInput) return null;
  if (fileInput instanceof File) return fileInput;
  if (fileInput instanceof FileList && fileInput.length > 0) return fileInput[0];
  if (Array.isArray(fileInput) && fileInput.length > 0 && fileInput[0] instanceof File) return fileInput[0];
  // react-hook-form sometimes passes an object with integer keys looking like array
  if (typeof fileInput === 'object' && fileInput[0] instanceof File) return fileInput[0];
  return null;
};

export const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
export const BASE_URL = import.meta.env.VITE_BASE_URL || "http://127.0.0.1:8000";

// Rasm URL'ini to'g'ri formatlash
export const getImageUrl = (image) => {
  if (!image) return null;
  // Agar base64 yoki to'liq URL bo'lsa
  if (image.startsWith('data:') || image.startsWith('http')) return image;
  // Nisbiy URL bo'lsa
  return `${BASE_URL}${image}`;
};

// Token refresh funksiyasi
const refreshToken = async () => {
  try {
    const refresh = localStorage.getItem("refresh");
    if (!refresh) {
      throw new Error("Refresh token topilmadi");
    }
    const res = await axios.post(`${API_URL}/token/refresh/`, { refresh });
    const newAccessToken = res.data.access;
    localStorage.setItem("access", newAccessToken);
    localStorage.setItem("token", newAccessToken);
    return newAccessToken;
  } catch (error) {
    // Refresh token ham eskirgan bo'lsa, login qilish kerak
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("token");
    window.location.href = "/auth/login";
    throw error;
  }
};

// Axios interceptor - 401 error bo'lganda avtomatik token refresh qilish
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Agar 401 error bo'lsa va token refresh qilinmagan bo'lsa
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const newToken = await refreshToken();
        // Yangi token bilan qayta so'rov yuborish
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axios(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// === RESTORANLAR ===
export const getRestaurants = async () => {
  try {
    const token = localStorage.getItem("access");
    const res = await axios.get(`${API_URL}/restaurants/`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    return res.data.results || res.data || [];
  } catch (error) {
    console.error("Restoranlarni olishda xato:", error);
    return [];
  }
};

export const getRestaurant = async (id) => {
  const token = localStorage.getItem("access");
  const res = await axios.get(`${API_URL}/restaurants/${id}/`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const createRestaurant = async (data) => {
  const token = localStorage.getItem("access");
  const endpoint = `${API_URL}/restaurants/create/`;

  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("owner_username", data.owner_username || data.username);
  formData.append("password", data.password);

  const logoFile = getFile(data.logo);
  const headerFile = getFile(data.header_image);

  if (logoFile) formData.append("logo", logoFile);
  if (headerFile) formData.append("header_image", headerFile);

  if (data.tables_count) formData.append("tables_count", data.tables_count);

  const res = await axios.post(endpoint, formData, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const updateRestaurant = async (id, data) => {
  const token = localStorage.getItem("access");
  const endpoint = `${API_URL}/restaurants/${id}/update/`;

  const formData = new FormData();

  if (data.name || data.newName) formData.append("name", data.name || data.newName);
  if (data.password) formData.append("password", data.password);
  if (data.owner_username || data.username) formData.append("owner_username", data.owner_username || data.username);
  if (data.tables_count) formData.append("tables_count", data.tables_count);

  const logoFile = getFile(data.logo);
  const headerFile = getFile(data.header_image);

  if (logoFile) formData.append("logo", logoFile);
  if (headerFile) formData.append("header_image", headerFile);

  const res = await axios.put(endpoint, formData, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const incrementRestaurantView = async (id) => {
  if (!id || id === 'null') return null;
  const endpoint = `${API_URL}/restaurants/${id}/view/`;
  try {
    const res = await axios.post(endpoint);
    return res.data;
  } catch (error) {
    console.error("Failed to increment restaurant view:", error);
    return null;
  }
};

export const deleteRestaurant = async (id) => {
  const token = localStorage.getItem("access");
  const url = `${API_URL}/restaurants/${id}/delete/`;
  try {
    const res = await axios.delete(url, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    return res.data;
  } catch (e) {
    if (e?.response?.status === 405) {
      // Ba'zi muhitlarda DELETE bloklangan bo'lishi mumkin — POST bilan urinib ko'ramiz
      const res2 = await axios.post(url, null, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      return res2.data;
    }
    throw e;
  }
};

export const getCategories = async (restaurantId) => {
  const token = localStorage.getItem("access");
  const res = await axios.get(
    `${API_URL}/restaurants/${restaurantId}/categories/`,
    {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );
  return res.data.results || res.data || [];
};

export const getCategory = async (restaurantId, categoryId) => {
  const res = await axios.get(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/`
  );
  return res.data;
};

export const createCategory = async (restaurantId, data) => {
  const token = localStorage.getItem("access");
  const endpoint = `${API_URL}/restaurants/${restaurantId}/categories/create/`;
  const formData = new FormData();
  formData.append("name", data.name || data.add);
  const imageFile = getFile(data.image);
  if (imageFile) formData.append("image", imageFile);

  const res = await axios.post(endpoint, formData, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const updateCategory = async (restaurantId, categoryId, data) => {
  const token = localStorage.getItem("access");
  const endpoint = `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/update/`;
  const formData = new FormData();
  if (data.name) formData.append("name", data.name);
  const imageFile = getFile(data.image);
  if (imageFile) formData.append("image", imageFile);

  const res = await axios.put(endpoint, formData, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const deleteCategory = async (restaurantId, categoryId) => {
  const token = localStorage.getItem("access");
  const endpoint = `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/delete/`;
  const res = await axios.delete(endpoint, {
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  return res.data;
};

// === ITEMS ===
export const getItems = async (restaurantId, categoryId, page = 1, pageSize = "", search = "") => {
  const token = localStorage.getItem("access");
  const res = await axios.get(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/?page=${page}&page_size=${pageSize}&search=${search}`,
    {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );
  return res.data;
};

export const getAllRestaurantItems = async (restaurantId, page = 1, search = "", pageSize = "") => {
  const token = localStorage.getItem("access");
  const res = await axios.get(
    `${API_URL}/restaurants/${restaurantId}/items/?page=${page}&search=${search}&page_size=${pageSize}`,
    {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );
  return res.data;
};

export const getItem = async (restaurantId, categoryId, itemId) => {
  const res = await axios.get(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/${itemId}/`
  );
  return res.data;
};

export const createItem = async (restaurantId, categoryId, data) => {
  const token = localStorage.getItem("access");
  const endpoint = `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/`;
  const formData = new FormData();
  formData.append("name", data.name);
  if (data.description) formData.append("description", data.description);
  if (data.price != null) formData.append("price", data.price);
  if (data.preparation_time != null) formData.append("preparation_time", data.preparation_time);
  if (data.rating != null) formData.append("rating", data.rating);

  const imageFile = getFile(data.image);
  if (imageFile) formData.append("image", imageFile);

  // Category bog'lash uchun (ko'p hollarda backend buni URL'dan oladi, lekin payload ham bo'lishi mumkin)
  formData.append("categories", categoryId);

  const res = await axios.post(endpoint, formData, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const updateItem = async (restaurantId, categoryId, itemId, data) => {
  const token = localStorage.getItem("access");
  const endpoint = `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/${itemId}/update/`;
  const formData = new FormData();
  if (data.name) formData.append("name", data.name);
  if (data.description) formData.append("description", data.description);
  if (data.price != null) formData.append("price", data.price);
  if (data.preparation_time != null) formData.append("preparation_time", data.preparation_time);
  if (data.rating != null) formData.append("rating", data.rating);

  const imageFile = getFile(data.image);
  if (imageFile) formData.append("image", imageFile);

  const res = await axios.put(endpoint, formData, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const deleteItem = async (restaurantId, categoryId, itemId) => {
  const token = localStorage.getItem("access");
  const endpoint = `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/${itemId}/delete/`;
  const res = await axios.delete(endpoint, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

// === REVIEWS ===
export const getReviews = async (itemId) => {
  const res = await axios.get(`${API_URL}/items/${itemId}/reviews/`);
  return res.data.results || res.data || [];
};

export const createReview = async (itemId, data) => {
  const res = await axios.post(`${API_URL}/items/${itemId}/reviews/`, data);
  return res.data;
};

// === DYNAMIC QR ===
export const getQRs = async () => {
  const token = localStorage.getItem("access");
  const res = await axios.get(`${API_URL}/qrs/`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data.results || res.data || [];
};

export const createQR = async (data) => {
  const token = localStorage.getItem("access");
  const res = await axios.post(`${API_URL}/qrs/`, data, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const updateQR = async (id, data) => {
  const token = localStorage.getItem("access");
  const res = await axios.patch(`${API_URL}/qrs/${id}/`, data, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const deleteQR = async (id) => {
  const token = localStorage.getItem("access");
  const res = await axios.delete(`${API_URL}/qrs/${id}/`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const resolveQR = async (code) => {
  const res = await axios.get(`${API_URL}/qrs/resolve/${code}/`);
  return res.data;
};

// === LOGIN (admin/superadmin uchun) ===
export const adminLogin = async (username, password) => {
  const res = await axios.post(`${API_URL}/login/`, { username, password });
  return res.data;
};
