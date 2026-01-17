import { Routes, Route, Navigate } from "react-router-dom";
import React, { Suspense, useState } from "react";
import PrivateRoute from "./PrivateRoute";
import ROUTE_PATHS from "../../utils/enum/router";
import Loader from "../Loader/Loader";

// Lazy loading pages for better performance
const Home = React.lazy(() => import("../../pages/Home/Home"));
const Login = React.lazy(() => import("../../pages/Login/Login"));
const SuperAdmin = React.lazy(() => import("../../pages/SuperAdmin/SuperAdmin"));
const Admin = React.lazy(() => import("../../pages/Admin/Admin"));
const CategoryPage = React.lazy(() => import("../../pages/Admin/CategoryPage/CategoryPage"));

export default function Router() {
  const restaurantId = sessionStorage.getItem("id");
  const [products, setProducts] = useState();

  return (
    <Suspense fallback={<Loader />}>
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
    </Suspense>
  );
}
