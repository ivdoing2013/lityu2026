import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, BarChart3, ShoppingCart, ArrowUpRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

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

const models = [
  { id: 1, name: 'GPT-4', contextWindow: 128000, pricePerToken: 0.03, description: 'OpenAI的最先进大语言模型，支持复杂推理和创意任务' },
  { id: 2, name: 'GPT-3.5 Turbo', contextWindow: 16000, pricePerToken: 0.0015, description: '高效且经济的大语言模型，适合大多数日常任务' },
  { id: 3, name: 'Claude 3 Opus', contextWindow: 200000, pricePerToken: 0.08, description: 'Anthropic的顶级模型，具有出色的理解和生成能力' },
  { id: 4, name: 'Claude 3 Sonnet', contextWindow: 200000, pricePerToken: 0.03, description: 'Anthropic的平衡模型，兼顾性能和成本' },
  { id: 5, name: 'Gemini Pro', contextWindow: 100000, pricePerToken: 0.0025, description: 'Google的先进大语言模型，支持多模态输入' }
]

const ModelDetailPage = () => {
  const { id } = useParams()
  const [model, setModel] = useState(null)
  const [tokenCount, setTokenCount] = useState(1000000)
  const [priceData, setPriceData] = useState([])

  useEffect(() => {
    const foundModel = models.find(m => m.id === parseInt(id))
    if (foundModel) {
      setModel(foundModel)
      
      // Calculate prices for each platform
      const data = platforms.map(platform => ({
        ...platform,
        totalPrice: (platform.pricePerToken * tokenCount / 1000).toFixed(2)
      })).sort((a, b) => parseFloat(a.totalPrice) - parseFloat(b.totalPrice))
      
      setPriceData(data)
    }
  }, [id, tokenCount])

  if (!model) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-slate-500">模型未找到</p>
      </div>
    )
  }

  // Chart data
  const chartData = priceData.map(platform => ({
    name: platform.name,
    price: parseFloat(platform.totalPrice)
  }))

  return (
    <div className="space-y-8">
      {/* Back Button */}
      <div>
        <Link 
          to="/" 
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
        >
          <ArrowLeft size={20} />
          返回首页
        </Link>
      </div>

      {/* Model Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-blue-600 to-cyan-400 rounded-3xl p-12 text-white"
      >
        <h1 className="text-4xl font-black mb-4">{model.name}</h1>
        <p className="text-xl opacity-90 mb-8 max-w-2xl">{model.description}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white bg-opacity-10 rounded-xl p-6">
            <h3 className="text-lg font-bold mb-2">上下文窗口</h3>
            <p className="text-2xl font-black">{model.contextWindow.toLocaleString()}</p>
          </div>
          <div className="bg-white bg-opacity-10 rounded-xl p-6">
            <h3 className="text-lg font-bold mb-2">基础价格</h3>
            <p className="text-2xl font-black">${model.pricePerToken.toFixed(4)} / 1000 tokens</p>
          </div>
        </div>
      </motion.div>

      {/* Price Comparison */}
      <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
        <h2 className="text-2xl font-bold mb-8">平台价格比较</h2>
        
        {/* Token Count */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Token 用量: {tokenCount.toLocaleString()}
          </label>
          <input
            type="range"
            min="10000"
            max="10000000"
            step="10000"
            value={tokenCount}
            onChange={(e) => setTokenCount(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Price Chart */}
        <div className="h-80 mb-8">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 70 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis 
                dataKey="name" 
                angle={-45} 
                textAnchor="end" 
                height={70} 
                tick={{ fontSize: 12 }}
              />
              <YAxis label={{ value: '价格 (USD)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value) => [`$${value}`, '价格']} />
              <Bar dataKey="price" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Price Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">平台</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">支持模型</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">核心特点</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">数据</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">价格 (USD)</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {priceData.map((platform, index) => (
                <tr key={platform.id} className={index === 0 ? 'bg-blue-50' : 'hover:bg-slate-50'}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-slate-900">{platform.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-slate-700">{platform.models}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-slate-700">{platform.feature}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-slate-700">{platform.data}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`font-bold ${index === 0 ? 'text-green-600' : 'text-slate-900'}`}>
                      ${platform.totalPrice}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-2">
                      <a 
                        href={platform.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        访问 <ArrowUpRight size={16} />
                      </a>
                      <button className="text-green-600 hover:text-green-800 flex items-center gap-1">
                        订购 <ShoppingCart size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default ModelDetailPage