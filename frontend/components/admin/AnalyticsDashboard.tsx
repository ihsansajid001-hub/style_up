import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Eye,
  MousePointer,
  BarChart3,
  Calendar,
  Download,
  Filter
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';

export function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  // Mock revenue data
  const revenueData = [
    { date: 'Jan 1', revenue: 4200, orders: 42, customers: 38 },
    { date: 'Jan 5', revenue: 5100, orders: 51, customers: 45 },
    { date: 'Jan 10', revenue: 4800, orders: 48, customers: 42 },
    { date: 'Jan 15', revenue: 6200, orders: 62, customers: 55 },
    { date: 'Jan 20', revenue: 7100, orders: 71, customers: 63 },
    { date: 'Jan 25', revenue: 6800, orders: 68, customers: 59 },
    { date: 'Jan 30', revenue: 8200, orders: 82, customers: 71 },
  ];

  // Category sales data
  const categoryData = [
    { name: 'Fashion', value: 35, sales: 12450 },
    { name: 'Decorations', value: 25, sales: 8900 },
    { name: 'Furniture', value: 20, sales: 7120 },
    { name: 'Accessories', value: 15, sales: 5340 },
    { name: 'Paintings', value: 5, sales: 1780 },
  ];

  // Product performance data
  const productPerformance = [
    { product: 'Elegant Silk Dress', views: 1245, clicks: 342, sales: 89, revenue: 16911 },
    { product: 'Modern Vase', views: 982, clicks: 287, sales: 67, revenue: 6029 },
    { product: 'Vintage Frame', views: 876, clicks: 234, sales: 54, revenue: 2457 },
    { product: 'Premium Leather Bag', views: 1567, clicks: 456, sales: 112, revenue: 27999 },
    { product: 'Abstract Canvas', views: 654, clicks: 189, sales: 43, revenue: 12897 },
  ];

  // Customer metrics
  const customerMetrics = [
    { metric: 'New Customers', value: 245, change: +12.5 },
    { metric: 'Returning Customers', value: 892, change: +8.3 },
    { metric: 'Avg. Order Value', value: 157.50, change: +5.2 },
    { metric: 'Customer Lifetime Value', value: 425.80, change: +15.7 },
  ];

  // Traffic sources
  const trafficSources = [
    { source: 'Direct', visitors: 4523, percentage: 35 },
    { source: 'Organic Search', visitors: 3890, percentage: 30 },
    { source: 'Social Media', visitors: 2584, percentage: 20 },
    { source: 'Referral', visitors: 1292, percentage: 10 },
    { source: 'Email', visitors: 647, percentage: 5 },
  ];

  const COLORS = ['#8b7355', '#a0826d', '#b69176', '#cca68e', '#e2bba6'];

  // Key metrics
  const keyMetrics = {
    totalRevenue: 45782.50,
    revenueGrowth: 12.5,
    totalOrders: 892,
    ordersGrowth: 8.3,
    avgOrderValue: 157.50,
    avgOrderGrowth: 5.2,
    conversionRate: 3.4,
    conversionGrowth: 0.8
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            Performance Overview
          </h3>
          <p className="text-sm text-muted-foreground mt-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Track your business metrics and insights
          </p>
        </div>
        
        <div className="flex gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-4 py-2 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>

          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Export Report</span>
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-xl p-6 border border-border"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <DollarSign className="w-6 h-6 text-primary" />
            </div>
            <span className={`text-sm flex items-center ${keyMetrics.revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {keyMetrics.revenueGrowth >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              {Math.abs(keyMetrics.revenueGrowth)}%
            </span>
          </div>
          <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            ${keyMetrics.totalRevenue.toLocaleString()}
          </h3>
          <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Total Revenue
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-xl p-6 border border-border"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-500/10 rounded-lg">
              <ShoppingCart className="w-6 h-6 text-blue-600" />
            </div>
            <span className={`text-sm flex items-center ${keyMetrics.ordersGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {keyMetrics.ordersGrowth >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              {Math.abs(keyMetrics.ordersGrowth)}%
            </span>
          </div>
          <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {keyMetrics.totalOrders.toLocaleString()}
          </h3>
          <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Total Orders
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-xl p-6 border border-border"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-500/10 rounded-lg">
              <BarChart3 className="w-6 h-6 text-green-600" />
            </div>
            <span className={`text-sm flex items-center ${keyMetrics.avgOrderGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {keyMetrics.avgOrderGrowth >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              {Math.abs(keyMetrics.avgOrderGrowth)}%
            </span>
          </div>
          <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            ${keyMetrics.avgOrderValue.toFixed(2)}
          </h3>
          <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Avg. Order Value
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-xl p-6 border border-border"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-500/10 rounded-lg">
              <MousePointer className="w-6 h-6 text-purple-600" />
            </div>
            <span className={`text-sm flex items-center ${keyMetrics.conversionGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {keyMetrics.conversionGrowth >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              {Math.abs(keyMetrics.conversionGrowth)}%
            </span>
          </div>
          <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {keyMetrics.conversionRate}%
          </h3>
          <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Conversion Rate
          </p>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue Over Time */}
        <div className="bg-card rounded-xl p-6 border border-border">
          <h4 className="text-lg text-foreground mb-6" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            Revenue Trends
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b7355" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8b7355" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
              <XAxis 
                dataKey="date" 
                style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '12px' }}
                stroke="#9ca3af"
              />
              <YAxis 
                style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '12px' }}
                stroke="#9ca3af"
              />
              <Tooltip 
                contentStyle={{ 
                  fontFamily: 'Cormorant Garamond, serif',
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#8b7355" 
                strokeWidth={2}
                fill="url(#colorRevenue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="bg-card rounded-xl p-6 border border-border">
          <h4 className="text-lg text-foreground mb-6" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            Sales by Category
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  fontFamily: 'Cormorant Garamond, serif',
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Orders & Customers */}
        <div className="bg-card rounded-xl p-6 border border-border">
          <h4 className="text-lg text-foreground mb-6" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            Orders & Customer Growth
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
              <XAxis 
                dataKey="date" 
                style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '12px' }}
                stroke="#9ca3af"
              />
              <YAxis 
                style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '12px' }}
                stroke="#9ca3af"
              />
              <Tooltip 
                contentStyle={{ 
                  fontFamily: 'Cormorant Garamond, serif',
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Legend 
                wrapperStyle={{ fontFamily: 'Cormorant Garamond, serif' }}
              />
              <Line 
                type="monotone" 
                dataKey="orders" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: '#3b82f6', r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="customers" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                dot={{ fill: '#8b5cf6', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Traffic Sources */}
        <div className="bg-card rounded-xl p-6 border border-border">
          <h4 className="text-lg text-foreground mb-6" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            Traffic Sources
          </h4>
          <div className="space-y-4">
            {trafficSources.map((source, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {source.source}
                  </span>
                  <span className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {source.visitors.toLocaleString()} ({source.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div 
                    className="h-2 rounded-full transition-all"
                    style={{ 
                      width: `${source.percentage}%`,
                      backgroundColor: COLORS[index % COLORS.length]
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Product Performance */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h4 className="text-lg text-foreground mb-6" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
          Top Performing Products
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Product
                </th>
                <th className="text-left px-4 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Views
                </th>
                <th className="text-left px-4 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Clicks
                </th>
                <th className="text-left px-4 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Sales
                </th>
                <th className="text-left px-4 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Revenue
                </th>
                <th className="text-left px-4 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Conversion
                </th>
              </tr>
            </thead>
            <tbody>
              {productPerformance.map((product, index) => (
                <tr key={index} className="border-b border-border hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {product.product}
                  </td>
                  <td className="px-4 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <div className="flex items-center">
                      <Eye className="w-4 h-4 mr-2 text-muted-foreground" />
                      {product.views.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <div className="flex items-center">
                      <MousePointer className="w-4 h-4 mr-2 text-muted-foreground" />
                      {product.clicks.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {product.sales}
                  </td>
                  <td className="px-4 py-4 text-foreground font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    ${product.revenue.toLocaleString()}
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-3 py-1 rounded-full text-xs bg-green-500/10 text-green-600">
                      {((product.sales / product.views) * 100).toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Metrics */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h4 className="text-lg text-foreground mb-6" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
          Customer Insights
        </h4>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {customerMetrics.map((metric, index) => (
            <div key={index} className="space-y-2">
              <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                {metric.metric}
              </p>
              <div className="flex items-end justify-between">
                <h5 className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                  {metric.metric.includes('Value') || metric.metric.includes('Order') 
                    ? `$${metric.value.toFixed(2)}` 
                    : metric.value.toLocaleString()}
                </h5>
                <span className={`text-sm flex items-center ${metric.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {metric.change >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                  {Math.abs(metric.change)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
