import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight, ChevronRight, Menu, User, X, Home, ShoppingCart, BarChart3 } from 'lucide-react'

// Components
import HomePage from './pages/HomePage'
import ModelDetailPage from './pages/ModelDetailPage'
import PlatformsPage from './pages/PlatformsPage'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

// Store
import { useAuthStore } from './store/authStore'

// Layout component
const Layout = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { user, logout } = useAuthStore()

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-secondary-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-secondary-200 shadow-sm transition-all duration-300">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              TokenPrice
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <NavLink to="/" label="首页" icon={<Home size={16} />} />
            <NavLink to="/platforms" label="平台" icon={<BarChart3 size={16} />} />
            {user ? (
              <>
                <NavLink to="/dashboard" label="个人中心" icon={<User size={16} />} />
                <button 
                  onClick={logout}
                  className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors px-4 py-2 rounded-lg hover:bg-secondary-50"
                >
                  退出
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" label="登录" />
                <NavLink to="/register" label="注册" />
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-secondary-700 p-2 rounded-lg hover:bg-secondary-50 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-white border-t border-secondary-200"
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-2">
              <MobileNavLink to="/" label="首页" icon={<Home size={16} />} onClick={() => setIsMenuOpen(false)} />
              <MobileNavLink to="/platforms" label="平台" icon={<BarChart3 size={16} />} onClick={() => setIsMenuOpen(false)} />
              {user ? (
                <>
                  <MobileNavLink to="/dashboard" label="个人中心" icon={<User size={16} />} onClick={() => setIsMenuOpen(false)} />
                  <button 
                    onClick={() => {
                      logout()
                      setIsMenuOpen(false)
                    }}
                    className="text-left text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors py-3 px-4 rounded-lg hover:bg-secondary-50 flex items-center gap-2"
                  >
                    退出
                  </button>
                </>
              ) : (
                <>
                  <MobileNavLink to="/login" label="登录" onClick={() => setIsMenuOpen(false)} />
                  <MobileNavLink to="/register" label="注册" onClick={() => setIsMenuOpen(false)} />
                </>
              )}
            </div>
          </motion.div>
        )}
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-secondary-200 py-12 mt-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              TokenPrice
            </div>
            <div className="flex flex-col items-center md:items-end gap-2">
              <div className="text-sm text-secondary-500">
                © 2026 TokenPrice. 版权所有
              </div>
              <div className="flex gap-4">
                <a href="#" className="text-secondary-400 hover:text-primary-600 transition-colors">
                  关于我们
                </a>
                <a href="#" className="text-secondary-400 hover:text-primary-600 transition-colors">
                  服务条款
                </a>
                <a href="#" className="text-secondary-400 hover:text-primary-600 transition-colors">
                  隐私政策
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

// Navigation Link Component
const NavLink = ({ to, label, icon }) => {
  return (
    <Link
      to={to}
      className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-secondary-50"
    >
      {icon}
      {label}
      <ChevronRight size={16} />
    </Link>
  )
}

// Mobile Navigation Link Component
const MobileNavLink = ({ to, label, icon, onClick }) => {
  return (
    <Link
      to={to}
      className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors py-3 px-4 rounded-lg hover:bg-secondary-50 flex items-center gap-2"
      onClick={onClick}
    >
      {icon}
      {label}
      <ChevronRight size={16} />
    </Link>
  )
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout><HomePage /></Layout>} />
        <Route path="/model/:id" element={<Layout><ModelDetailPage /></Layout>} />
        <Route path="/platforms" element={<Layout><PlatformsPage /></Layout>} />
        <Route path="/dashboard" element={<Layout><DashboardPage /></Layout>} />
        <Route path="/login" element={<Layout><LoginPage /></Layout>} />
        <Route path="/register" element={<Layout><RegisterPage /></Layout>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default App