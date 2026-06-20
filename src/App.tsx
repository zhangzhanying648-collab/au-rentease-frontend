import './App.css'

import {BrowserRouter, Navigate, Route, Routes} from "react-router-dom";
import Login from "./pages/auth/Login.tsx";
import ProtectedRoute from "./pages/auth/ProtectedRoute.tsx";
import PropertyDetail from "./pages/properties/PropertyDetail.tsx";
import AppSkeleton from "./pages/antd/AppSkeleton.tsx";
import UserLoginForm from "./pages/antd/UserLoginForm.tsx";
import HomePortal from "./pages/dashboard/HomePortal.tsx";
import ProductManager from "./pages/properties/ProductManager.tsx";
import PropertyManager2 from "./pages/properties-test/PropertyManager2.tsx";

function App() {
  return (
      <BrowserRouter>
        <Routes>
          //根据路径自动分流，默认去login
          <Route path="/" element={<Navigate to="/index" replace />} />

          //开放空间：登录页面
          <Route path="/login" element={ <Login/> } />

          //防御空间：必须有token的才能进入dashboard
          <Route path="/index" element={
            <ProtectedRoute>
              <HomePortal />
            </ProtectedRoute>
          } />

          <Route path="/management/*" element={
            <ProtectedRoute>
              <AppSkeleton />
            </ProtectedRoute>
          } />

          <Route path="/userlogin" element={
            <ProtectedRoute>
              <UserLoginForm />
            </ProtectedRoute>
          } />

          <Route path="/productmanager" element={
            <ProtectedRoute>
              <ProductManager />
            </ProtectedRoute>
          } />

          <Route path="/propertymanager2" element={
            <ProtectedRoute>
              <PropertyManager2 />
            </ProtectedRoute>
          } />



          <Route path="/properties/:id" element={<PropertyDetail />} />


          //未知路径，一律回首页
          <Route path={"*"} element={
            <Navigate to={"/"} replace />
          } />



        </Routes>
      </BrowserRouter>

  );
}

export default App;