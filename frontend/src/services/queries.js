import axios from "axios";

// Rasmni resize qilish funksiyasi - katta rasmlarni kichiklashtiradi
const resizeImage = (file, maxWidth = 800, maxHeight = 800, quality = 0.8) =>
  new Promise((resolve, reject) => {
    // Agar rasm bo'lmasa, null qaytarish
    if (!file || !file.type?.startsWith('image/')) {
      resolve(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Resize kerak bo'lmasa, original rasmni qaytarish
        if (img.width <= maxWidth && img.height <= maxHeight) {
          toBase64Original(file).then(resolve).catch(reject);
          return;
        }

        // Yangi o'lchamlarni hisoblash (aspect ratio saqlash)
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        // Canvas yordamida resize qilish
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Base64 ga o'tkazish
        const resizedBase64 = canvas.toDataURL(file.type || 'image/jpeg', quality);
        resolve(resizedBase64);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

// Original toBase64 funksiyasi (resize qilinmagan fayllar uchun)
const toBase64Original = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

// Asosiy toBase64 funksiyasi - resize bilan
const toBase64 = async (file) => {
  // Rasmlarni resize qilish, boshqa fayllarni original holda yuborish
  if (file && file.type?.startsWith('image/')) {
    return resizeImage(file);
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

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:10012/api";
const BASE_URL = import.meta.env.VITE_BASE_URL || "http://127.0.0.1:10012";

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
  const token = localStorage.getItem("access");
  const res = await axios.get(`${API_URL}/restaurants/`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data.results;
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

  // Extract files robustly using helper
  const logoFile = getFile(data.logo);
  const headerFile = getFile(data.header_image);

  const logo = logoFile ? await toBase64(logoFile) : undefined;
  const header_image = headerFile ? await toBase64(headerFile) : undefined;

  const payload = {
    name: data.name,
    owner_username: data.owner_username || data.username,
    password: data.password,
    ...(logo ? { logo } : {}),
    ...(header_image ? { header_image } : {}),
  };
  const res = await axios.post(endpoint, payload, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const updateRestaurant = async (id, data) => {
  const token = localStorage.getItem("access");
  const endpoint = `${API_URL}/restaurants/${id}/update/`;

  // Extract files robustly using helper
  const logoFile = getFile(data.logo);
  const headerFile = getFile(data.header_image);

  const logo = logoFile ? await toBase64(logoFile) : undefined;
  const header_image = headerFile ? await toBase64(headerFile) : undefined;

  const payload = {
    ...(data.name || data.newName ? { name: data.name || data.newName } : {}),
    ...(data.password ? { password: data.password } : {}),
    ...(logo ? { logo } : {}),
    ...(header_image ? { header_image } : {}),
  };
  const res = await axios.put(endpoint, payload, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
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
  return res.data.results;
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
  const image = data.image ? await toBase64(data.image) : undefined;
  const payload = { name: data.name || data.add, ...(image ? { image } : {}) };
  const res = await axios.post(endpoint, payload, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const updateCategory = async (restaurantId, categoryId, data) => {
  const token = localStorage.getItem("access");
  const endpoint = `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/update/`;
  const image = data.image ? await toBase64(data.image) : undefined;
  const payload = { ...(data.name ? { name: data.name } : {}), ...(image ? { image } : {}) };
  const res = await axios.put(endpoint, payload, {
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
export const getItems = async (restaurantId, categoryId) => {
  const token = localStorage.getItem("access");
  const res = await axios.get(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/`,
    {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );
  return res.data.results;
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
  const image = data.image ? await toBase64(data.image) : undefined;
  const payload = {
    name: data.name,
    ...(data.description ? { description: data.description } : {}),
    ...(data.price != null ? { price: data.price } : {}),
    ...(data.preparation_time != null ? { preparation_time: data.preparation_time } : {}),
    ...(data.rating != null ? { rating: data.rating } : {}),
    ...(image ? { image } : {}),
  };
  const res = await axios.post(endpoint, payload, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.data;
};

export const updateItem = async (restaurantId, categoryId, itemId, data) => {
  const token = localStorage.getItem("access");
  const endpoint = `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/${itemId}/update/`;
  const image = data.image ? await toBase64(data.image) : undefined;
  const payload = {
    name: data.name,
    ...(data.description ? { description: data.description } : {}),
    ...(data.price != null ? { price: data.price } : {}),
    ...(data.preparation_time != null ? { preparation_time: data.preparation_time } : {}),
    ...(data.rating != null ? { rating: data.rating } : {}),
    ...(image ? { image } : {}),
  };
  const res = await axios.put(endpoint, payload, {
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

// === LOGIN (admin/superadmin uchun) ===
export const adminLogin = async (username, password) => {
  const res = await axios.post(`${API_URL}/login/`, { username, password });
  return res.data;
};
