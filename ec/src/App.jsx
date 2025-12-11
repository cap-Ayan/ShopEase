import React from 'react'
import { Routes, Route, NavLink } from 'react-router-dom'
import Home from './pages/Home'
import Productdetails from './pages/Productdetails'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import Profile from './pages/Profile'
import Cart from './pages/Cart'
import Wishlist from './pages/Wishlist'
import Admin from './pages/Admin'
import Dashboard from './pages/Dashboard'
import EditProduct from './pages/EditProduct'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import ChatBot from './components/ChatBot'

const App = () => {
  const linkClasses = "text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-300";
  const activeLinkClasses = "bg-gray-900 text-white px-3 py-2 rounded-md text-sm font-medium";

  return (
    <main className="bg-[#f4f4f5] w-full min-h-screen overflow-x-hidden">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/productdetails/:id" element={<Productdetails />} />
        <Route path='/signin' element={<SignIn />} />
        <Route path='/signup' element={<SignUp />} />
        <Route path='/profile' element={<Profile />} />
        <Route path='/cart' element={<Cart />} />
        <Route path='/wishlist' element={<Wishlist />} />
        <Route path='/adminpnl' element={<Admin />} />
        <Route path='/dashboard' element={<Dashboard />} />
        <Route path='/editProducts/:id' element={<EditProduct />} />
        <Route path='/checkout' element={<Checkout />} />
        <Route path='/order-success' element={<OrderSuccess />} />
      </Routes>
      <ChatBot />
    </main>
  )
}

export default App
