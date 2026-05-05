import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, ShoppingCart, BarChart3, LogOut, Settings, ChevronRight } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

const DashboardPage = () => {
  const { user, logout } = useAuthStore()
  const [activeTab, setActiveTab] = useState('overview')

  // Mock order data
  const orders = [
    {
      id: 1,
      platform: 'DeerAPI',
      model: 'GPT-4',
      tokens: 1000000,
      price: 10.00,
      date: '2024-01-15',
      status: 'Completed'
    },
    {
      id: 2,
      platform: '硅基流动',
      model: 'GPT-3.5 Turbo',
      tokens: 5000000,
      price: 6.00,
      date: '2024-01-10',
      status: 'Completed'
    },
    {
      id: 3,
      platform: 'n1n.ai',
      model: 'Claude 3 Sonnet',
      tokens: 2000000,
      price: 26.00,
      date: '2024-01-05',
      status: 'Pending'
    }
  ]

  // Mock usage data
  const usageData = [
    { month: 'Jan', tokens: 1500000 },
    { month: 'Feb', tokens: 2200000 },
    { month: 'Mar', tokens: 1800000 },
    { month: 'Apr', tokens: 2500000 },
    { month: 'May', tokens: 3000000 },
    { month: 'Jun', tokens: 2800000 }
  ]

  if (!user) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-slate-500">请先登录</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-blue-600 to-cyan-400 rounded-3xl p-12 text-white"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
            <User size={32} className="text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">欢迎回来，{user.username}</h1>
            <p className="opacity-90">管理您的 token 订单和使用情况</p>
          </div>
        </div>
      </motion.div>

      {/* Dashboard Tabs */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200">
        {/* Tab Navigation */}
        <div className="border-b border-slate-200 px-8 py-4">
          <div className="flex space-x-8">
            <TabButton 
              active={activeTab === 'overview'} 
              onClick={() => setActiveTab('overview')}
              icon={<BarChart3 size={20} />}
              label="概览"
            />
            <TabButton 
              active={activeTab === 'orders'} 
              onClick={() => setActiveTab('orders')}
              icon={<ShoppingCart size={20} />}
              label="订单"
            />
            <TabButton 
              active={activeTab === 'settings'} 
              onClick={() => setActiveTab('settings')}
              icon={<Settings size={20} />}
              label="设置"
            />
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-8">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold">使用概览</h2>
              
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="总订单数" value={12} icon={<ShoppingCart size={24} />} />
                <StatCard title="总消费" value="$128.50" icon={<BarChart3 size={24} />} />
                <StatCard title="已使用 Token" value="12,500,000" icon={<BarChart3 size={24} />} />
              </div>

              {/* Usage Chart */}
              <div className="bg-slate-50 rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-4">Token 使用趋势</h3>
                <div className="h-64">
                  {/* Simple bar chart representation */}
                  <div className="flex justify-between items-end h-full">
                    {usageData.map((item, index) => (
                      <div key={index} className="flex flex-col items-center" style={{ width: '15%' }}>
                        <div 
                          className="bg-blue-600 rounded-t-lg" 
                          style={{ 
                            height: `${(item.tokens / 3000000) * 100}%`,
                            width: '80%'
                          }}
                        />
                        <span className="text-xs text-slate-500 mt-2">{item.month}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Orders */}
              <div>
                <h3 className="text-lg font-bold mb-4">最近订单</h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">订单号</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">平台</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">模型</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Token</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">价格</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">状态</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {orders.slice(0, 3).map(order => (
                        <tr key={order.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-slate-900">#{order.id}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-slate-900">{order.platform}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-slate-900">{order.model}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-slate-900">{order.tokens.toLocaleString()}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-slate-900">${order.price.toFixed(2)}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              order.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold">所有订单</h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">订单号</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">平台</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">模型</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Token</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">价格</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">日期</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">状态</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-slate-900">#{order.id}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-slate-900">{order.platform}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-slate-900">{order.model}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-slate-900">{order.tokens.toLocaleString()}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-slate-900">${order.price.toFixed(2)}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-slate-900">{order.date}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            order.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold">账户设置</h2>
              <div className="space-y-6">
                <div className="bg-slate-50 rounded-2xl p-6">
                  <h3 className="text-lg font-bold mb-4">个人信息</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">用户名</label>
                      <input 
                        type="text" 
                        defaultValue={user.username} 
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">邮箱</label>
                      <input 
                        type="email" 
                        defaultValue={user.email} 
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="bg-slate-50 rounded-2xl p-6">
                  <h3 className="text-lg font-bold mb-4">密码设置</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">当前密码</label>
                      <input 
                        type="password" 
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">新密码</label>
                      <input 
                        type="password" 
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">确认新密码</label>
                      <input 
                        type="password" 
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <button className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors">
                    保存更改
                  </button>
                </div>
                
                <div className="border-t border-slate-200 pt-6">
                  <button 
                    onClick={logout}
                    className="flex items-center gap-2 text-red-600 hover:text-red-800 font-medium"
                  >
                    <LogOut size={20} />
                    退出登录
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Tab Button Component
const TabButton = ({ active, onClick, icon, label }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-1 py-2 border-b-2 font-medium transition-colors ${
        active ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}

// Stat Card Component
const StatCard = ({ title, value, icon }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-slate-500">{title}</h3>
        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  )
}

export default DashboardPage