import { Routes, Route, Navigate } from "react-router-dom";
import React, { Suspense, useState } from "react";
import PrivateRoute from "./PrivateRoute";
import ROUTE_PATHS from "../../utils/enum/router";
import Loader from "../Loader/Loader";

// Lazy loading pages for better performance
import Landing from "../Landing/Landing";
const Home = React.lazy(() => import("../../pages/Home/Home"));
const Login = React.lazy(() => import("../../pages/Login/Login"));
const SuperAdmin = React.lazy(() => import("../../pages/SuperAdmin/SuperAdmin"));
const Admin = React.lazy(() => import("../../pages/Admin/Admin"));
const CategoryPage = React.lazy(() => import("../../pages/Admin/CategoryPage/CategoryPage"));
const QRManagement = React.lazy(() => import("../../pages/SuperAdmin/QRManagement"));

export default function Router() {
  const restaurantId = sessionStorage.getItem("id");
  const [products, setProducts] = useState();

  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="/qr/:code" element={<Home />} />

        {/* Landing page - asosiy sahifa */}
        <Route path="/" element={<Landing />} />

        <Route path={ROUTE_PATHS.LOGIN} element={<Login />} />

        <Route path={ROUTE_PATHS.HOME} element={<Home />} />
        <Route path={ROUTE_PATHS.RESTAURANT} element={<Home />} />

        <Route
          path={ROUTE_PATHS.SUPER_ADMIN}
          element={
            <PrivateRoute>
              <SuperAdmin />
            </PrivateRoute>
          }
        />

        <Route
          path="/super-admin/qrs"
          element={
            <PrivateRoute>
              <QRManagement />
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

        {/* Noma'lum yo'llar uchun */}
        <Route
          path="*"
          element={<Navigate to={restaurantId && restaurantId !== "null" ? `/restaurants/${restaurantId}` : "/"} replace />}
        />
      </Routes>
    </Suspense>
  );
}
