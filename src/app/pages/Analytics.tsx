import { Link, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { TrendingUp, TrendingDown, Clock, CheckCircle, ArrowLeft } from 'lucide-react';

export default function Analytics() {
  const { user } = useAuth();
  const { issues, getIssueStats } = useData();
  const navigate = useNavigate();

  if (!user || user.role !== 'admin') {
    navigate('/login');
    return null;
  }

  const stats = getIssueStats();

  // Calculate metrics
  const resolutionRate = stats.total > 0 ? ((stats.resolved / stats.total) * 100).toFixed(1) : '0';
  const avgResponseTime = '72'; // Mock average in hours
  const activeIssues = stats.pending + stats.acknowledged + stats.inProgress;

  // Status data
  const statusData = [
    { id: 'pending', name: 'Pending', value: stats.pending, color: '#f59e0b' },
    { id: 'acknowledged', name: 'Acknowledged', value: stats.acknowledged, color: '#3b82f6' },
    { id: 'in-progress', name: 'In Progress', value: stats.inProgress, color: '#8b5cf6' },
    { id: 'resolved', name: 'Resolved', value: stats.resolved, color: '#10b981' },
    { id: 'rejected', name: 'Rejected', value: stats.rejected, color: '#ef4444' },
  ].filter(item => item.value > 0); // Filter out zero values to avoid duplicate keys

  // Category data
  const categoryData = Object.entries(stats.byCategory)
    .filter(([_, value]) => value > 0) // Filter out zero values
    .map(([key, value]) => ({
      id: key,
      name: key.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      count: value,
    }));

  // Department data
  const departmentData = Object.entries(stats.byDepartment)
    .filter(([_, value]) => value > 0) // Filter out zero values
    .map(([key, value]) => ({
      id: key,
      name: key.toUpperCase(),
      total: value,
      resolved: issues.filter(i => i.department === key && i.status === 'resolved').length,
      pending: issues.filter(i => i.department === key && i.status === 'pending').length,
    }));

  // Mock monthly trend data
  const monthlyTrendData = [
    { id: 'oct', month: 'Oct', reported: 45, resolved: 38 },
    { id: 'nov', month: 'Nov', reported: 52, resolved: 45 },
    { id: 'dec', month: 'Dec', reported: 48, resolved: 42 },
    { id: 'jan', month: 'Jan', reported: 61, resolved: 55 },
    { id: 'feb', month: 'Feb', reported: 58, resolved: 52 },
    { id: 'mar', month: 'Mar', reported: 65, resolved: 58 },
  ];

  // Response time by category (mock data)
  const responseTimeData = [
    { id: 'pothole', category: 'Pothole', avgHours: 68 },
    { id: 'garbage', category: 'Garbage', avgHours: 48 },
    { id: 'water', category: 'Water', avgHours: 96 },
    { id: 'streetlight', category: 'Streetlight', avgHours: 52 },
    { id: 'drainage', category: 'Drainage', avgHours: 84 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold">
            CivicReport Admin
          </Link>
          <nav className="flex items-center gap-4">
            <Link to="/admin">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link to="/admin/manage">
              <Button variant="ghost">Manage Issues</Button>
            </Link>
            <Link to="/admin/departments">
              <Button variant="ghost">Departments</Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Link to="/admin" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="size-4 mr-2" />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Advanced Analytics</h1>
          <p className="text-gray-600">Detailed insights and performance metrics</p>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Resolution Rate</CardDescription>
              <CardTitle className="text-3xl text-green-600">{resolutionRate}%</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1 text-sm text-green-600">
                <TrendingUp className="size-4" />
                <span>+5.2% from last month</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Avg Response Time</CardDescription>
              <CardTitle className="text-3xl">{avgResponseTime}h</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1 text-sm text-green-600">
                <TrendingDown className="size-4" />
                <span>-8h improvement</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Active Issues</CardDescription>
              <CardTitle className="text-3xl text-blue-600">{activeIssues}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-500 flex items-center gap-1">
                <Clock className="size-4" />
                Requires attention
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Completed This Month</CardDescription>
              <CardTitle className="text-3xl text-green-600">58</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-500 flex items-center gap-1">
                <CheckCircle className="size-4" />
                March 2026
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Trends</CardTitle>
              <CardDescription>Issues reported vs resolved over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="reported" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Status Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Current Status Distribution</CardTitle>
              <CardDescription>Breakdown of all issues by status</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry) => (
                      <Cell key={`cell-${entry.id}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Department Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Department Performance</CardTitle>
              <CardDescription>Total, resolved, and pending issues by department</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={departmentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total" fill="#3b82f6" name="Total" />
                  <Bar dataKey="resolved" fill="#10b981" name="Resolved" />
                  <Bar dataKey="pending" fill="#f59e0b" name="Pending" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Average Response Time by Category */}
          <Card>
            <CardHeader>
              <CardTitle>Avg Response Time by Category</CardTitle>
              <CardDescription>Average hours to resolution</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={responseTimeData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="category" type="category" />
                  <Tooltip />
                  <Bar dataKey="avgHours" fill="#8b5cf6" name="Hours" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 3 */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Issues by Category */}
          <Card>
            <CardHeader>
              <CardTitle>Issues by Category</CardTitle>
              <CardDescription>Distribution of reported issue types</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="count" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Department Efficiency */}
          <Card>
            <CardHeader>
              <CardTitle>Department Efficiency</CardTitle>
              <CardDescription>Resolution rate by department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {departmentData.map((dept) => {
                  const rate = dept.total > 0 ? ((dept.resolved / dept.total) * 100).toFixed(1) : '0';
                  return (
                    <div key={dept.name}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{dept.name}</span>
                        <span className="text-sm text-gray-600">{rate}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full transition-all"
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Department</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-4xl font-bold text-green-600 mb-2">ELECTRICITY</div>
                <p className="text-gray-600">85% resolution rate</p>
                <p className="text-sm text-gray-500 mt-2">Average response: 52 hours</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Most Common Issue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">Water Leakage</div>
                <p className="text-gray-600">{stats.byCategory['water-leakage']} reports</p>
                <p className="text-sm text-gray-500 mt-2">Requires attention</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Citizen Engagement</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600 mb-2">5,234</div>
                <p className="text-gray-600">Total upvotes</p>
                <p className="text-sm text-gray-500 mt-2">+12% from last month</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}