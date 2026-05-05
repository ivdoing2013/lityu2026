import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, ChevronDown, Search, ArrowUpRight, ShoppingCart, Star, Award, Zap, Globe } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const platforms = [
  {
    id: 1,
    name: '硅基流动',
    models: '100+',
    feature: '自研SiliconLLM推理框架',
    data: '600万用户',
    pricePerToken: 0.0012,
    link: 'https://example.com/guiji',
    rating: 4.8,
    icon: <Zap size={24} />
  },
  {
    id: 2,
    name: '七牛云AI',
    models: '100+',
    feature: 'OpenAI/Anthropic双协议',
    data: '3000万Token免费',
    pricePerToken: 0.0015,
    link: 'https://example.com/qiniu',
    rating: 4.6,
    icon: <Globe size={24} />
  },
  {
    id: 3,
    name: 'DMXAPI',
    models: '300+',
    feature: '多模态聚合',
    data: 'LangChain适配',
    pricePerToken: 0.0018,
    link: 'https://example.com/dmxapi',
    rating: 4.7,
    icon: <Star size={24} />
  },
  {
    id: 4,
    name: 'DeerAPI',
    models: '500+',
    feature: '价格低20%',
    data: 'SLA 99%',
    pricePerToken: 0.0010,
    link: 'https://example.com/deerapi',
    rating: 4.9,
    icon: <Award size={24} />
  },
  {
    id: 5,
    name: 'n1n.ai',
    models: '500+',
    feature: '1:1汇率模式',
    data: '延迟300ms',
    pricePerToken: 0.0013,
    link: 'https://example.com/n1n',
    rating: 4.7,
    icon: <Zap size={24} />
  },
  {
    id: 6,
    name: 'CloseAI',
    models: '未公开',
    feature: '亚洲最大中转',
    data: '阿里腾讯客户',
    pricePerToken: 0.0016,
    link: 'https://example.com/closeai',
    rating: 4.5,
    icon: <Globe size={24} />
  },
  {
    id: 7,
    name: 'AiHubMix',
    models: '200+',
    feature: '分钟级新模型',
    data: 'OpenAI/Claude',
    pricePerToken: 0.0014,
    link: 'https://example.com/aihubmix',
    rating: 4.6,
    icon: <Star size={24} />
  },
  {
    id: 8,
    name: '神马中转API',
    models: '650+',
    feature: '国内直连',
    data: '故障自动切换',
    pricePerToken: 0.0017,
    link: 'https://example.com/shenma',
    rating: 4.8,
    icon: <Award size={24} />
  }
]

const models = [
  { id: 1, name: 'GPT-4', contextWindow: 128000, pricePerToken: 0.03 },
  { id: 2, name: 'GPT-3.5 Turbo', contextWindow: 16000, pricePerToken: 0.0015 },
  { id: 3, name: 'Claude 3 Opus', contextWindow: 200000, pricePerToken: 0.08 },
  { id: 4, name: 'Claude 3 Sonnet', contextWindow: 200000, pricePerToken: 0.03 },
  { id: 5, name: 'Gemini Pro', contextWindow: 100000, pricePerToken: 0.0025 }
]

const HomePage = () => {
  const [selectedModel, setSelectedModel] = useState(models[0])
  const [tokenCount, setTokenCount] = useState(1000000)
  const [sortBy, setSortBy] = useState('price')
  const [searchTerm, setSearchTerm] = useState('')

  // Calculate prices for each platform
  const priceData = useMemo(() => {
    return platforms
      .filter(platform => 
        platform.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        platform.feature.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .map(platform => ({
        ...platform,
        totalPrice: (platform.pricePerToken * tokenCount / 1000).toFixed(2)
      }))
      .sort((a, b) => {
        if (sortBy === 'price') {
          return parseFloat(a.totalPrice) - parseFloat(b.totalPrice)
        } else if (sortBy === 'models') {
          return parseInt(b.models) - parseInt(a.models)
        } else if (sortBy === 'rating') {
          return b.rating - a.rating
        }
        return 0
      })
  }, [tokenCount, searchTerm, sortBy])

  // Chart data
  const chartData = useMemo(() => {
    return priceData.map(platform => ({
      name: platform.name,
      price: parseFloat(platform.totalPrice)
    }))
  }, [priceData])

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-primary-600 to-primary-400 rounded-3xl p-16 text-white relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[url('https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=abstract%20AI%20technology%20background%20with%20blue%20gradient%20and%20digital%20elements&image_size=landscape_16_9')] bg-cover bg-center opacity-20"></div>
        <div className="relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold font-display mb-6 leading-tight">
            AI 模型 Token 价格比较平台
          </h1>
          <p className="text-xl md:text-2xl opacity-90 mb-10 max-w-3xl leading-relaxed">
            帮助您比较不同平台的大模型 token 价格，选择性价比最高的 AI 服务
          </p>
          <div className="flex flex-wrap gap-6">
            <a 
              href="#comparison" 
              className="bg-white text-primary-600 px-10 py-4 rounded-xl font-bold text-lg flex items-center gap-3 hover:bg-opacity-90 transition-all transform hover:scale-105 shadow-lg"
            >
              <BarChart3 size={24} />
              开始比较
            </a>
            <a 
              href="#platforms" 
              className="bg-transparent border-2 border-white text-white px-10 py-4 rounded-xl font-bold text-lg flex items-center gap-3 hover:bg-white hover:bg-opacity-10 transition-all transform hover:scale-105"
            >
              浏览平台
            </a>
          </div>
        </div>
      </motion.div>

      {/* Price Comparison Tool */}
      <section id="comparison" className="bg-white rounded-3xl p-8 shadow-card border border-secondary-200">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <h2 className="text-3xl font-bold font-display text-secondary-900">价格比较工具</h2>
          <div className="text-sm text-secondary-500">
            实时比较 {priceData.length} 个平台的价格
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Model Selection */}
          <div className="bg-secondary-50 rounded-2xl p-6">
            <label className="block text-sm font-medium text-secondary-700 mb-3">选择模型</label>
            <select
              value={selectedModel.id}
              onChange={(e) => setSelectedModel(models.find(m => m.id === parseInt(e.target.value)) || models[0])}
              className="w-full px-4 py-3 bg-white border border-secondary-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            >
              {models.map(model => (
                <option key={model.id} value={model.id}>
                  {model.name} (上下文窗口: {model.contextWindow})
                </option>
              ))}
            </select>
          </div>

          {/* Token Count */}
          <div className="bg-secondary-50 rounded-2xl p-6">
            <label className="block text-sm font-medium text-secondary-700 mb-3">
              Token 用量: {tokenCount.toLocaleString()}
            </label>
            <input
              type="range"
              min="10000"
              max="10000000"
              step="10000"
              value={tokenCount}
              onChange={(e) => setTokenCount(parseInt(e.target.value))}
              className="w-full h-3 bg-secondary-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
            <div className="flex justify-between mt-2 text-xs text-secondary-500">
              <span>10K</span>
              <span>10M</span>
            </div>
          </div>

          {/* Sort By */}
          <div className="bg-secondary-50 rounded-2xl p-6">
            <label className="block text-sm font-medium text-secondary-700 mb-3">排序方式</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-secondary-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            >
              <option value="price">价格从低到高</option>
              <option value="models">模型数量从多到少</option>
              <option value="rating">评分从高到低</option>
            </select>
          </div>
        </div>

        {/* Search */}
        <div className="mb-10">
          <div className="relative">
            <Search size={20} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-secondary-400" />
            <input
              type="text"
              placeholder="搜索平台或功能..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-secondary-50 border border-secondary-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            />
          </div>
        </div>

        {/* Price Chart */}
        <div className="h-96 mb-10 bg-secondary-50 rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4 text-secondary-900">价格对比</h3>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 70 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="name" 
                angle={-45} 
                textAnchor="end" 
                height={70} 
                tick={{ fontSize: 12, fill: '#475569' }}
              />
              <YAxis label={{ value: '价格 (USD)', angle: -90, position: 'insideLeft', fill: '#475569' }} tick={{ fill: '#475569' }} />
              <Tooltip 
                formatter={(value) => [`$${value}`, '价格']}
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e2e8f0',
                  borderRadius: '0.75rem',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar dataKey="price" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Price Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-secondary-50">
                <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider rounded-tl-xl">平台</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider">支持模型</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider">核心特点</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider">数据</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider">价格 (USD)</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider rounded-tr-xl">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-200">
              {priceData.map((platform, index) => (
                <motion.tr 
                  key={platform.id} 
                  className={index === 0 ? 'bg-primary-50' : 'hover:bg-secondary-50'}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600">
                        {platform.icon}
                      </div>
                      <div>
                        <div className="font-semibold text-secondary-900">{platform.name}</div>
                        <div className="flex items-center gap-1 text-xs text-secondary-500">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              size={12} 
                              fill={i < Math.floor(platform.rating) ? '#fbbf24' : 'none'} 
                              stroke={i < Math.floor(platform.rating) ? '#fbbf24' : '#cbd5e1'} 
                            />
                          ))}
                          <span>{platform.rating}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="text-secondary-700 font-medium">{platform.models}</div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="text-secondary-700">{platform.feature}</div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="text-secondary-700">{platform.data}</div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className={`font-bold ${index === 0 ? 'text-accent-600' : 'text-secondary-900'}`}>
                      ${platform.totalPrice}
                    </div>
                    {index === 0 && (
                      <div className="text-xs text-accent-600 font-medium">最优惠</div>
                    )}
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <a 
                        href={platform.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-800 flex items-center gap-1 text-sm font-medium transition-colors"
                      >
                        访问 <ArrowUpRight size={14} />
                      </a>
                      <button className="text-accent-600 hover:text-accent-800 flex items-center gap-1 text-sm font-medium transition-colors">
                        订购 <ShoppingCart size={14} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Platforms Section */}
      <section id="platforms" className="space-y-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h2 className="text-3xl font-bold font-display text-secondary-900">热门平台</h2>
          <a 
            href="/platforms" 
            className="flex items-center gap-2 text-primary-600 hover:text-primary-800 font-medium transition-colors"
          >
            查看全部 <ChevronDown size={16} />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {platforms.slice(0, 4).map(platform => (
            <motion.div
              key={platform.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: platform.id * 0.1 }}
              className="bg-white rounded-2xl p-6 shadow-card border border-secondary-200 hover:shadow-card-hover transition-all transform hover:translate-y-[-5px]"
            >
              <div className="flex justify-between items-start mb-5">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600">
                  {platform.icon}
                </div>
                <span className="bg-primary-100 text-primary-600 text-xs font-bold px-3 py-1 rounded-full">
                  {platform.models}
                </span>
              </div>
              <h3 className="text-xl font-bold font-display text-secondary-900 mb-3">{platform.name}</h3>
              <p className="text-secondary-600 mb-5">{platform.feature}</p>
              <div className="flex justify-between items-center mb-5">
                <span className="text-sm text-secondary-500">{platform.data}</span>
                <div className="flex items-center gap-1 text-xs text-secondary-500">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={12} 
                      fill={i < Math.floor(platform.rating) ? '#fbbf24' : 'none'} 
                      stroke={i < Math.floor(platform.rating) ? '#fbbf24' : '#cbd5e1'} 
                    />
                  ))}
                  <span>{platform.rating}</span>
                </div>
              </div>
              <div className="flex gap-3">
                <a 
                  href={platform.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex-1 bg-primary-600 text-white px-4 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-primary-700 transition-colors"
                >
                  访问 <ArrowUpRight size={16} />
                </a>
                <button className="flex-1 bg-accent-600 text-white px-4 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-accent-700 transition-colors">
                  订购 <ShoppingCart size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-primary-700 to-primary-500 rounded-3xl p-16 text-white text-center relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[url('https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=abstract%20technology%20background%20with%20blue%20gradient%20and%20digital%20elements&image_size=landscape_16_9')] bg-cover bg-center opacity-20"></div>
        <div className="relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold font-display mb-6">开始使用 TokenPrice</h2>
          <p className="text-xl opacity-90 mb-10 max-w-3xl mx-auto leading-relaxed">
            注册账号，获取更多功能，包括收藏比较、订单管理和个性化推荐
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <a 
              href="/register" 
              className="bg-white text-primary-700 px-10 py-4 rounded-xl font-bold text-lg flex items-center gap-2 hover:bg-opacity-90 transition-all transform hover:scale-105 shadow-lg"
            >
              立即注册
            </a>
            <a 
              href="/login" 
              className="bg-transparent border-2 border-white text-white px-10 py-4 rounded-xl font-bold text-lg flex items-center gap-2 hover:bg-white hover:bg-opacity-10 transition-all transform hover:scale-105"
            >
              登录账号
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default HomePage