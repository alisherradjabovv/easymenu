import create from "zustand";

export const useStore = create((set) => ({
  user: null,

  superAdmin: {
    username: "SuperAdmin",
    password: "SuperAdmin",
  },

  admin: {
    username: "Admin",
    password: "Admin",
  },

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
    set(() => ({
      user: null,
      role: "guest",
    }));
  },
}));
