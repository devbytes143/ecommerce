import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";

import Home from './pages/Home/Home'
import Products from './pages/Products/Products'
import ProductDetails from "./pages/ProductDetails/ProductDetails.jsx";
import Cart from "./pages/Cart/Cart.jsx";
import Login from "./pages/Login/Login.jsx";
import Profile from "./pages/Profile/Profile.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Register from "./pages/Register/Register.jsx";
import Checkout from "./pages/Checkout/Checkout.jsx";
import OrderConfirmation from "./pages/OrderConfirmation/OrderConfirmation.jsx";
import Orders from "./pages/Orders/Orders.jsx";
import OrderDetails from "./pages/OrderDetails/OrderDetails.jsx";
import AdminDashboard from "./pages/Admin/AdminDashboard.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import AdminOrders from "./pages/Admin/AdminOrders.jsx";
import AdminCategories from "./pages/Admin/AdminCategories.jsx";
import AdminProducts from "./pages/Admin/AdminProducts.jsx";
import AdminOrderDetails from "./pages/Admin/AdminOrderDetails.jsx";
import Categories from "./pages/Categories/Categories.jsx";

function App() {
  return (
      <BrowserRouter>
          <Navbar />

          <Routes>

              <Route path="/" element={<Home />}/>

              <Route path="/products" element={<Products />}/>

              <Route path="/products/:id" element={<ProductDetails />}/>

              <Route path="/register" element={<Register />}/>

              <Route path="/login" element={<Login />}/>

              <Route path="/profile" element={<ProtectedRoute> <Profile /></ProtectedRoute>}/>

              <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>}/>

              <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>}/>

              <Route path="/order-confirmation" element={<ProtectedRoute><OrderConfirmation /></ProtectedRoute>}/>

              <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>}/>

              <Route path="/orders/:orderId" element={<ProtectedRoute><OrderDetails /></ProtectedRoute>}/>

              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>}/>

              <Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>}/>

              <Route path="/admin/categories" element={<AdminRoute><AdminCategories /></AdminRoute>}/>

              <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>}/>

              <Route path="/admin/orders/:orderId" element={<AdminRoute><AdminOrderDetails /></AdminRoute>}/>

              <Route path="/categories" element={<Categories />}/>
          </Routes>

          <Footer />
      </BrowserRouter>

  )
}

export default App