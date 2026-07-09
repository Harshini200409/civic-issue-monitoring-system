import { Link, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FileText, CheckCircle, Clock, AlertCircle, TrendingUp, Users, LogOut, BarChart3, Settings } from 'lucide-react';
import { useEffect } from 'react';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const { issues, getIssueStats } = useData();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user || user.role !== 'admin') {
    return null;
  }

  const stats = getIssueStats();

  const statusData = [
    { id: 'pending', name: 'Pending', value: stats.pending, color: '#f59e0b' },
    { id: 'acknowledged', name: 'Acknowledged', value: stats.acknowledged, color: '#3b82f6' },
    { id: 'in-progress', name: 'In Progress', value: stats.inProgress, color: '#8b5cf6' },
    { id: 'resolved', name: 'Resolved', value: stats.resolved, color: '#10b981' },
    { id: 'rejected', name: 'Rejected', value: stats.rejected, color: '#ef4444' },
  ].filter(item => item.value > 0); // Filter out zero values to avoid duplicate keys

  const categoryData = Object.entries(stats.byCategory)
    .filter(([_, value]) => value > 0) // Filter out zero values
    .map(([key, value]) => ({
      id: key,
      name: key.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      count: value,
    }));

  const departmentData = Object.entries(stats.byDepartment)
    .filter(([_, value]) => value > 0) // Filter out zero values
    .map(([key, value]) => ({
      id: key,
      name: key.toUpperCase(),
      issues: value,
    }));

  const recentIssues = [...issues]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 5);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'acknowledged':
        return 'bg-blue-100 text-blue-800';
      case 'in-progress':
        return 'bg-purple-100 text-purple-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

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
            <Link to="/admin/analytics">
              <Button variant="ghost">Analytics</Button>
            </Link>
            <Link to="/admin/departments">
              <Button variant="ghost">Departments</Button>
            </Link>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="size-4 mr-2" />
              Logout
            </Button>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Monitor and manage civic issues across all departments</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Issues</CardDescription>
              <CardTitle className="text-3xl">{stats.total}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-500 flex items-center gap-1">
                <FileText className="size-4" />
                All time reports
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Pending Review</CardDescription>
              <CardTitle className="text-3xl text-yellow-600">{stats.pending}</CardTitle>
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
              <CardDescription>In Progress</CardDescription>
              <CardTitle className="text-3xl text-purple-600">
                {stats.acknowledged + stats.inProgress}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-500 flex items-center gap-1">
                <AlertCircle className="size-4" />
                Being addressed
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Resolved</CardDescription>
              <CardTitle className="text-3xl text-green-600">{stats.resolved}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-500 flex items-center gap-1">
                <CheckCircle className="size-4" />
                {stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0}% completion rate
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Status Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Status Distribution</CardTitle>
              <CardDescription>Current status of all issues</CardDescription>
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
                    outerRadius={80}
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

          {/* Department Workload */}
          <Card>
            <CardHeader>
              <CardTitle>Department Workload</CardTitle>
              <CardDescription>Issues assigned to each department</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={departmentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="issues" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Category Breakdown */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Issues by Category</CardTitle>
            <CardDescription>Distribution of reported issue types</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Link to="/admin/manage" className="block">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <div className="size-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <FileText className="size-6 text-blue-600" />
                </div>
                <CardTitle>Manage Issues</CardTitle>
                <CardDescription>
                  Review, update status, and assign tasks to departments
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/admin/analytics" className="block">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <div className="size-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="size-6 text-purple-600" />
                </div>
                <CardTitle>Advanced Analytics</CardTitle>
                <CardDescription>
                  View detailed reports and performance metrics
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/admin/departments" className="block">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <div className="size-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Settings className="size-6 text-green-600" />
                </div>
                <CardTitle>Department Overview</CardTitle>
                <CardDescription>
                  Monitor department performance and workload
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>

        {/* Recent Issues */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Issues</CardTitle>
            <CardDescription>Latest reported civic problems</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentIssues.map((issue) => (
                <Link key={issue.id} to={`/issue/${issue.id}`}>
                  <div className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold">{issue.title}</h3>
                      <Badge className={getStatusColor(issue.status)}>
                        {issue.status.replace('-', ' ')}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{issue.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div>Category: {issue.category}</div>
                      <div>Department: {issue.department.toUpperCase()}</div>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="size-4" />
                        {issue.upvotes} upvotes
                      </div>
                      <div className="ml-auto">
                        Reported by {issue.userName}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}