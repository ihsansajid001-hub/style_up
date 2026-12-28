import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  BarChart3,
  Download} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { toast } from 'sonner';
import { getAnalytics } from '../../lib/admin-api-service';
import { downloadCsv } from '../../lib/csv';

interface Metric {
  value: number;
  growth: number | null; // Percentage, null when there was nothing in the period before
}

interface Analytics {
  revenue: Metric;
  orders: Metric;
  averageOrder: Metric;
  newCustomers: Metric;
  returningCustomers: number;
  averageCustomerSpend: number;
  series: { date: string; revenue: number; orders: number }[];
  categories: { name: string; revenue: number }[];
  products: { id: number; name: string; sold: number; revenue: number; stock: number }[];
}

const COLORS = ['#8b7355', '#a0826d', '#b69176', '#cca68e', '#e2bba6'];
const money = (value: number) => `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Growth({ metric }: { metric: Metric }) {
  if (metric.growth === null) return null;
  const Icon = metric.growth >= 0 ? TrendingUp : TrendingDown;
  return (
    <span
      className={`text-sm flex items-center ${metric.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}
      title="Compared with the period before"
    >
      <Icon className="w-4 h-4 mr-1" />
      {Math.abs(metric.growth)}%
    </span>
  );
}

export function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState(30);

  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    let current = true; // A slow answer for an earlier period must not replace a newer one
    getAnalytics(timeRange)
      .then(result => { if (current) setData(result); })
      .catch(error => { if (current) toast.error(error.message || 'Failed to load analytics'); });
    return () => { current = false; };
  }, [timeRange]);

  if (!data) {
    return <p className="text-muted-foreground">Loading analytics...</p>;
  }

  const series = data.series.map(point => ({
    ...point,
    date: new Date(`${point.date}T00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }));

  const customerMetrics = [
    { label: 'New Customers', value: data.newCustomers.value.toLocaleString() },
    { label: 'Returning Customers', value: data.returningCustomers.toLocaleString() },
    { label: 'Avg. Spend per Customer (all time)', value: money(data.averageCustomerSpend) },
  ];

  const handleExport = () => downloadCsv(`analytics-${timeRange}-days`, [
    ['Date', 'Revenue', 'Orders'],
    ...data.series.map(point => [point.date, point.revenue, point.orders]),
    [],
    ['Product', 'Sold', 'Revenue', 'In stock'],
    ...data.products.map(product => [product.name, product.sold, product.revenue, product.stock]),
  ]);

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
            onChange={(e) => setTimeRange(Number(e.target.value))}
            className="px-4 py-2 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last year</option>
          </select>

          <button onClick={handleExport} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2">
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
            <Growth metric={data.revenue} />
          </div>
          <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {money(data.revenue.value)}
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
            <Growth metric={data.orders} />
          </div>
          <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {data.orders.value.toLocaleString()}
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
            <Growth metric={data.averageOrder} />
          </div>
          <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {money(data.averageOrder.value)}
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
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <Growth metric={data.newCustomers} />
          </div>
          <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {data.newCustomers.value.toLocaleString()}
          </h3>
          <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            New Customers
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
            <AreaChart data={series}>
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
                data={data.categories}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="revenue"
              >
                {data.categories.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => money(value)}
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

        {/* Orders */}
        <div className="lg:col-span-2 bg-card rounded-xl p-6 border border-border">
          <h4 className="text-lg text-foreground mb-6" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            Orders
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={series}>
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
              <Line 
                type="monotone" 
                dataKey="orders" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: '#3b82f6', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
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
                  Sold
                </th>
                <th className="text-left px-4 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Revenue
                </th>
                <th className="text-left px-4 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  In Stock
                </th>
              </tr>
            </thead>
            <tbody>
              {data.products.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">No sales in this period</td>
                </tr>
              )}
              {data.products.map((product) => (
                <tr key={product.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {product.name}
                  </td>
                  <td className="px-4 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {product.sold}
                  </td>
                  <td className="px-4 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {money(product.revenue)}
                  </td>
                  <td className="px-4 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {product.stock}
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
        <div className="grid md:grid-cols-3 gap-6">
          {customerMetrics.map((metric) => (
            <div key={metric.label} className="space-y-2">
              <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                {metric.label}
              </p>
              <h5 className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                {metric.value}
              </h5>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
