const ROUTE_PATHS = {
  HOME: "/",
  RESTAURANT: "/restaurants/:id",
  LOGIN: "/auth/login",
  SUPER_ADMIN: "/min/super-admin",
  ADMIN: "/min/admin",
  ADMIN_CATEGORIES: "/min/admin/:category",
  WAITER: "/waiter",
  KITCHEN: "/kitchen",
  REPORTS: "/reports",
};

export const getRoleByPath = (pathname) => {
  if (pathname.startsWith("/min/super-admin")) return "superAdmin";
  if (pathname.startsWith("/min/admin")) return "admin";
  return "guest";
};

export default ROUTE_PATHS;
