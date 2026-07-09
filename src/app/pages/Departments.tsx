import { Link, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useData, Department } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Construction, Trash2, Droplets, Zap, Waves, Building2, ArrowLeft, TrendingUp } from 'lucide-react';

export default function Departments() {
  const { user } = useAuth();
  const { issues, getIssuesByDepartment } = useData();
  const navigate = useNavigate();

  if (!user || user.role !== 'admin') {
    navigate('/login');
    return null;
  }

  const departments: Array<{
    id: Department;
    name: string;
    icon: any;
    color: string;
    bgColor: string;
  }> = [
    { id: 'roads', name: 'Roads & Infrastructure', icon: Construction, color: 'text-orange-600', bgColor: 'bg-orange-100' },
    { id: 'sanitation', name: 'Sanitation & Waste', icon: Trash2, color: 'text-green-600', bgColor: 'bg-green-100' },
    { id: 'water', name: 'Water Supply', icon: Droplets, color: 'text-blue-600', bgColor: 'bg-blue-100' },
    { id: 'electricity', name: 'Electricity & Lighting', icon: Zap, color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
    { id: 'drainage', name: 'Drainage & Sewage', icon: Waves, color: 'text-cyan-600', bgColor: 'bg-cyan-100' },
    { id: 'general', name: 'General Services', icon: Building2, color: 'text-gray-600', bgColor: 'bg-gray-100' },
  ];

  const getDepartmentStats = (deptId: Department) => {
    const deptIssues = getIssuesByDepartment(deptId);
    const total = deptIssues.length;
    const pending = deptIssues.filter(i => i.status === 'pending').length;
    const inProgress = deptIssues.filter(i => i.status === 'acknowledged' || i.status === 'in-progress').length;
    const resolved = deptIssues.filter(i => i.status === 'resolved').length;
    const resolutionRate = total > 0 ? ((resolved / total) * 100).toFixed(1) : '0';

    return { total, pending, inProgress, resolved, resolutionRate };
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
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Link to="/admin" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="size-4 mr-2" />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Department Overview</h1>
          <p className="text-gray-600">Monitor workload and performance across all departments</p>
        </div>

        {/* Department Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {departments.map((dept) => {
            const stats = getDepartmentStats(dept.id);
            const Icon = dept.icon;

            return (
              <Card key={dept.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`size-12 ${dept.bgColor} rounded-lg flex items-center justify-center`}>
                      <Icon className={`size-6 ${dept.color}`} />
                    </div>
                    <Badge variant="outline">{stats.total} issues</Badge>
                  </div>
                  <CardTitle>{dept.name}</CardTitle>
                  <CardDescription>Department ID: {dept.id.toUpperCase()}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Resolution Rate</span>
                      <span className="text-sm font-semibold text-green-600">{stats.resolutionRate}%</span>
                    </div>
                    <Progress value={parseFloat(stats.resolutionRate)} className="h-2" />
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-sm">
                    <div>
                      <div className="font-semibold text-yellow-600">{stats.pending}</div>
                      <div className="text-gray-500">Pending</div>
                    </div>
                    <div>
                      <div className="font-semibold text-purple-600">{stats.inProgress}</div>
                      <div className="text-gray-500">Active</div>
                    </div>
                    <div>
                      <div className="font-semibold text-green-600">{stats.resolved}</div>
                      <div className="text-gray-500">Resolved</div>
                    </div>
                  </div>

                  <Link to={`/admin/manage?department=${dept.id}`}>
                    <Button variant="outline" className="w-full">
                      View Issues
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Department Comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Department Comparison</CardTitle>
            <CardDescription>Performance metrics across all departments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Department</th>
                    <th className="text-center py-3 px-4">Total Issues</th>
                    <th className="text-center py-3 px-4">Pending</th>
                    <th className="text-center py-3 px-4">In Progress</th>
                    <th className="text-center py-3 px-4">Resolved</th>
                    <th className="text-center py-3 px-4">Resolution Rate</th>
                    <th className="text-center py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((dept) => {
                    const stats = getDepartmentStats(dept.id);
                    const Icon = dept.icon;

                    return (
                      <tr key={dept.id} className="border-b hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className={`size-8 ${dept.bgColor} rounded-lg flex items-center justify-center`}>
                              <Icon className={`size-4 ${dept.color}`} />
                            </div>
                            <span className="font-medium">{dept.name}</span>
                          </div>
                        </td>
                        <td className="text-center py-4 px-4 font-semibold">{stats.total}</td>
                        <td className="text-center py-4 px-4">
                          <Badge className="bg-yellow-100 text-yellow-800">{stats.pending}</Badge>
                        </td>
                        <td className="text-center py-4 px-4">
                          <Badge className="bg-purple-100 text-purple-800">{stats.inProgress}</Badge>
                        </td>
                        <td className="text-center py-4 px-4">
                          <Badge className="bg-green-100 text-green-800">{stats.resolved}</Badge>
                        </td>
                        <td className="text-center py-4 px-4">
                          <div className="flex items-center justify-center gap-2">
                            <span className="font-semibold">{stats.resolutionRate}%</span>
                            {parseFloat(stats.resolutionRate) > 70 && (
                              <TrendingUp className="size-4 text-green-600" />
                            )}
                          </div>
                        </td>
                        <td className="text-center py-4 px-4">
                          <Link to={`/admin/manage?department=${dept.id}`}>
                            <Button variant="outline" size="sm">
                              Manage
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
