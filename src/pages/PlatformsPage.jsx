import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, ArrowUpRight, ShoppingCart, Filter } from 'lucide-react'

const platforms = [
  {
    id: 1,
    name: '硅基流动',
    models: '100+',
    feature: '自研SiliconLLM推理框架',
    data: '600万用户',
    pricePerToken: 0.0012,
    link: 'https://example.com/guiji'
  },
  {
    id: 2,
    name: '七牛云AI',
    models: '100+',
    feature: 'OpenAI/Anthropic双协议',
    data: '3000万Token免费',
    pricePerToken: 0.0015,
    link: 'https://example.com/qiniu'
  },
  {
    id: 3,
    name: 'DMXAPI',
    models: '300+',
    feature: '多模态聚合',
    data: 'LangChain适配',
    pricePerToken: 0.0018,
    link: 'https://example.com/dmxapi'
  },
  {
    id: 4,
    name: 'DeerAPI',
    models: '500+',
    feature: '价格低20%',
    data: 'SLA 99%',
    pricePerToken: 0.0010,
    link: 'https://example.com/deerapi'
  },
  {
    id: 5,
    name: 'n1n.ai',
    models: '500+',
    feature: '1:1汇率模式',
    data: '延迟300ms',
    pricePerToken: 0.0013,
    link: 'https://example.com/n1n'
  },
  {
    id: 6,
    name: 'CloseAI',
    models: '未公开',
    feature: '亚洲最大中转',
    data: '阿里腾讯客户',
    pricePerToken: 0.0016,
    link: 'https://example.com/closeai'
  },
  {
    id: 7,
    name: 'AiHubMix',
    models: '200+',
    feature: '分钟级新模型',
    data: 'OpenAI/Claude',
    pricePerToken: 0.0014,
    link: 'https://example.com/aihubmix'
  },
  {
    id: 8,
    name: '神马中转API',
    models: '650+',
    feature: '国内直连',
    data: '故障自动切换',
    pricePerToken: 0.0017,
    link: 'https://example.com/shenma'
  }
]

const PlatformsPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('name')

  // Filter and sort platforms
  const filteredPlatforms = platforms
    .filter(platform => 
      platform.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      platform.feature.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      } else if (sortBy === 'price') {
        return a.pricePerToken - b.pricePerToken
      } else if (sortBy === 'models') {
        return parseInt(b.models) - parseInt(a.models)
      }
      return 0
    })

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-blue-600 to-cyan-400 rounded-3xl p-12 text-white"
      >
        <h1 className="text-4xl font-black mb-4">AI 模型平台</h1>
        <p className="text-xl opacity-90 mb-8 max-w-2xl">
          浏览和比较所有支持 AI 模型的平台，找到最适合您的选择
        </p>
      </motion.div>

      {/* Filter and Search */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <h2 className="text-2xl font-bold">所有平台</h2>
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            {/* Search */}
            <div className="relative flex-grow sm:flex-grow-0">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="搜索平台或功能..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            {/* Sort */}
            <div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="name">按名称排序</option>
                <option value="price">按价格从低到高</option>
                <option value="models">按模型数量从多到少</option>
              </select>
            </div>
          </div>
        </div>

        {/* Platform Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlatforms.map((platform, index) => (
            <motion.div
              key={platform.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold text-slate-900">{platform.name}</h3>
                <span className="bg-blue-100 text-blue-600 text-xs font-bold px-2 py-1 rounded-full">
                  {platform.models}
                </span>
              </div>
              <p className="text-slate-600 mb-4">{platform.feature}</p>
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-slate-500">{platform.data}</span>
                <span className="text-sm font-bold text-slate-900">
                  ${platform.pricePerToken.toFixed(4)} / 1000 tokens
                </span>
              </div>
              <div className="flex gap-2">
                <a 
                  href={platform.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium flex items-center justify-center gap-1 hover:bg-blue-700 transition-colors"
                >
                  访问 <ArrowUpRight size={16} />
                </a>
                <button className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg font-medium flex items-center justify-center gap-1 hover:bg-green-700 transition-colors">
                  订购 <ShoppingCart size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* No Results */}
        {filteredPlatforms.length === 0 && (
          <div className="flex items-center justify-center h-64">
            <p className="text-slate-500">未找到匹配的平台</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default PlatformsPage