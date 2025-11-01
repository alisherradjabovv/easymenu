import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../../pages/Home/Home";
import Login from "../../pages/Login/Login";
import SuperAdmin from "../../pages/SuperAdmin/SuperAdmin";
import Admin from "../../pages/Admin/Admin";
import PrivateRoute from "./PrivateRoute";
import CategoryPage from "../../pages/Admin/CategoryPage/CategoryPage";
import ROUTE_PATHS from "../../utils/enum/router";
import { useState } from "react";

export default function Router() {
  const restaurantId = sessionStorage.getItem("id");
  const [products, setProducts] = useState();

  return (
    <Routes>
      <Route path={ROUTE_PATHS.LOGIN} element={<Login />} />

      <Route path={ROUTE_PATHS.HOME} element={<Home />} />

      <Route
        path={ROUTE_PATHS.SUPER_ADMIN}
        element={
          <PrivateRoute>
            <SuperAdmin />
          </PrivateRoute>
        }
      />

      <Route
        path={ROUTE_PATHS.ADMIN}
        element={
          <PrivateRoute>
            <Admin setProducts={setProducts} />
          </PrivateRoute>
        }
      />

      <Route
        path={ROUTE_PATHS.ADMIN_CATEGORIES}
        element={<CategoryPage products={products} />}
      />

      <Route
        path="*"
        element={<Navigate to={`/restaurants/${restaurantId}`} replace />}
      />
    </Routes>
  );
}
