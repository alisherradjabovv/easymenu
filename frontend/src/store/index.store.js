import create from "zustand";

export const useStore = create((set) => ({
  user: null,
  role: localStorage.getItem("role") || "guest",

  setUser: (user, role) => {
    localStorage.setItem("role", role);
    localStorage.setItem("user", JSON.stringify(user));
    set(() => ({
      user,
      role,
    }));
  },

  logout: () => {
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("token");
    sessionStorage.clear(); // Barcha IDlarni o'chirish (id, categoryId, etc)
    set(() => ({
      user: null,
      role: "guest",
    }));
  },
}));
