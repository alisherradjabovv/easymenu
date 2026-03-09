import create from "zustand";

export const useStore = create((set) => ({
  user: JSON.parse(localStorage.getItem("user")) || null,
  role: localStorage.getItem("role") || "guest",
  favorites: JSON.parse(localStorage.getItem("favorites")) || [],
  searchQuery: "",
  activeView: "home", // "home" or "favorites"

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
