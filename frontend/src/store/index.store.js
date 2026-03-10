import create from "zustand";

// Dark mode ni sahifa yuklanganda qo'llash
const savedTheme = localStorage.getItem("theme") || "light";
document.documentElement.setAttribute("data-theme", savedTheme);

export const useStore = create((set) => ({
  user: JSON.parse(localStorage.getItem("user")) || null,
  role: localStorage.getItem("role") || "guest",
  favorites: JSON.parse(localStorage.getItem("favorites")) || [],
  searchQuery: "",
  activeView: "home", // "home" or "favorites"
  darkMode: savedTheme === "dark",

  setUser: (user, role) => {
    localStorage.setItem("role", role);
    localStorage.setItem("user", JSON.stringify(user));
    set(() => ({
      user,
      role,
    }));
  },

  toggleFavorite: (itemId) => {
    set((state) => {
      const isFavorite = state.favorites.some(id => String(id) === String(itemId));
      const newFavorites = isFavorite
        ? state.favorites.filter((id) => String(id) !== String(itemId))
        : [...state.favorites, itemId];

      localStorage.setItem("favorites", JSON.stringify(newFavorites));
      return { favorites: newFavorites };
    });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setActiveView: (view) => set({ activeView: view }),

  toggleDarkMode: () => {
    set((state) => {
      const newDark = !state.darkMode;
      const theme = newDark ? "dark" : "light";
      localStorage.setItem("theme", theme);
      document.documentElement.setAttribute("data-theme", theme);
      return { darkMode: newDark };
    });
  },

  logout: () => {
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("token");
    localStorage.removeItem("favorites");
    sessionStorage.clear();
    set(() => ({
      user: null,
      role: "guest",
      favorites: [],
      searchQuery: "",
      activeView: "home",
    }));
  },
}));
