import axios from "axios";
const API_URL = "https://api.menu.startpetrol.uz/api";

// === RESTORANLAR ===
export const getRestaurants = async () => {
  const res = await axios.get(`${API_URL}/restaurants/`);
  return res.data.results;
};

export const getRestaurant = async (id) => {
  const res = await axios.get(`${API_URL}/restaurants/${id}/`);
  return res.data;
};

export const createRestaurant = async (data) => {
  const res = await axios.post(`${API_URL}/restaurants/create/`, data);
  return res.data;
};

export const updateRestaurant = async (id, data) => {
  const res = await axios.put(`${API_URL}/restaurants/${id}/update/`, data);
  return res.data;
};

export const deleteRestaurant = async (id) => {
  const res = await axios.delete(`${API_URL}/restaurants/${id}/delete/`);
  return res.data;
};

// === KATEGORIYALAR ===
export const getCategories = async (restaurantId) => {
  const token = localStorage.getItem("access");
  const res = await axios.get(
    `${API_URL}/restaurants/${restaurantId}/categories/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data.results;
};

export const getCategory = async (restaurantId, categoryId) => {
  const token = localStorage.getItem("access");
  const res = await axios.get(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
};

export const createCategory = async (restaurantId, data) => {
  const token = localStorage.getItem("access");
  const res = await axios.post(
    `${API_URL}/restaurants/${restaurantId}/categories/`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
};

export const updateCategory = async (restaurantId, categoryId, data) => {
  const token = localStorage.getItem("access");
  const res = await axios.put(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
};

export const deleteCategory = async (restaurantId, categoryId) => {
  const token = localStorage.getItem("access");
  const res = await axios.delete(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
};

// === ITEMS ===
export const getItems = async (restaurantId, categoryId) => {
  const token = localStorage.getItem("access");
  const res = await axios.get(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data.results;
};

export const getItem = async (restaurantId, categoryId, itemId) => {
  const token = localStorage.getItem("access");
  const res = await axios.get(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/${itemId}/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
};

export const createItem = async (restaurantId, categoryId, data) => {
  const token = localStorage.getItem("access");
  const res = await axios.post(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
};

export const updateItem = async (restaurantId, categoryId, itemId, data) => {
  const token = localStorage.getItem("access");
  const res = await axios.put(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/${itemId}/`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
};

export const deleteItem = async (restaurantId, categoryId, itemId) => {
  const token = localStorage.getItem("access");
  const res = await axios.delete(
    `${API_URL}/restaurants/${restaurantId}/categories/${categoryId}/items/${itemId}/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
};

// === LOGIN (admin/superadmin uchun) ===
export const adminLogin = async (username, password) => {
  const res = await axios.post(`${API_URL}/login/`, { username, password });
  return res.data;
};
