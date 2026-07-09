import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { MapPin, TrendingUp, Search, Filter, ArrowLeft } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function TrackIssues() {
  const { user } = useAuth();
  const { getIssuesByUser } = useData();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  const myIssues = getIssuesByUser(user.id);

  const filteredIssues = myIssues.filter(issue => {
    const matchesSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         issue.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'acknowledged':
        return 'bg-blue-100 text-blue-800';
      case 'in-progress':
        return 'bg-purple-100 text-purple-800';
      case 'pending-verification':
        return 'bg-orange-100 text-orange-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryLabel = (category: string) => {
    return category.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const groupedByStatus = {
    pending: filteredIssues.filter(i => i.status === 'pending'),
    acknowledged: filteredIssues.filter(i => i.status === 'acknowledged'),
    inProgress: filteredIssues.filter(i => i.status === 'in-progress'),
    resolved: filteredIssues.filter(i => i.status === 'resolved'),
    rejected: filteredIssues.filter(i => i.status === 'rejected'),
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold">
            CivicReport
          </Link>
          <nav className="flex items-center gap-4">
            <Link to="/citizen">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link to="/report">
              <Button variant="ghost">Report Issue</Button>
            </Link>
            <Link to="/community">
              <Button variant="ghost">Community</Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Link to="/citizen" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="size-4 mr-2" />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Track Your Issues</h1>
          <p className="text-gray-600">Monitor the progress of all your reported civic issues</p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                <Input
                  placeholder="Search issues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <Filter className="size-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="acknowledged">Acknowledged</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="pending-verification">Pending Verification</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">
              All ({filteredIssues.length})
            </TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({groupedByStatus.pending.length})
            </TabsTrigger>
            <TabsTrigger value="in-progress">
              In Progress ({groupedByStatus.acknowledged.length + groupedByStatus.inProgress.length})
            </TabsTrigger>
            <TabsTrigger value="resolved">
              Resolved ({groupedByStatus.resolved.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            {filteredIssues.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-gray-500 mb-4">No issues found</p>
                  <Link to="/report">
                    <Button>Report Your First Issue</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredIssues.map((issue) => (
                  <Link key={issue.id} to={`/issue/${issue.id}`}>
                    <Card className={`hover:shadow-md transition-shadow ${
                      issue.status === 'pending-verification' ? 'border-2 border-orange-300 bg-orange-50' : ''
                    }`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-lg">{issue.title}</h3>
                              <Badge className={getStatusColor(issue.status)}>
                                {issue.status.replace('-', ' ')}
                              </Badge>
                              <Badge variant="outline">
                                {getCategoryLabel(issue.category)}
                              </Badge>
                              {issue.status === 'pending-verification' && (
                                <Badge className="bg-orange-600 text-white animate-pulse">
                                  ⚠️ Action Required
                                </Badge>
                              )}
                            </div>
                            <p className="text-gray-600 mb-3">{issue.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <MapPin className="size-4" />
                            {issue.location.address}
                          </div>
                          <div className="flex items-center gap-1">
                            <TrendingUp className="size-4" />
                            {issue.upvotes} upvotes
                          </div>
                          <div className="ml-auto">
                            Reported {formatDistanceToNow(issue.createdAt, { addSuffix: true })}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="pending">
            <div className="space-y-4">
              {groupedByStatus.pending.map((issue) => (
                <Link key={issue.id} to={`/issue/${issue.id}`}>
                  <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">{issue.title}</h3>
                            <Badge className={getStatusColor(issue.status)}>
                              {issue.status}
                            </Badge>
                          </div>
                          <p className="text-gray-600">{issue.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <MapPin className="size-4" />
                          {issue.location.address}
                        </div>
                        <div className="ml-auto">
                          {formatDistanceToNow(issue.createdAt, { addSuffix: true })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="in-progress">
            <div className="space-y-4">
              {[...groupedByStatus.acknowledged, ...groupedByStatus.inProgress].map((issue) => (
                <Link key={issue.id} to={`/issue/${issue.id}`}>
                  <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">{issue.title}</h3>
                            <Badge className={getStatusColor(issue.status)}>
                              {issue.status.replace('-', ' ')}
                            </Badge>
                          </div>
                          <p className="text-gray-600">{issue.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <MapPin className="size-4" />
                          {issue.location.address}
                        </div>
                        <div className="ml-auto">
                          {formatDistanceToNow(issue.createdAt, { addSuffix: true })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="resolved">
            <div className="space-y-4">
              {groupedByStatus.resolved.map((issue) => (
                <Link key={issue.id} to={`/issue/${issue.id}`}>
                  <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">{issue.title}</h3>
                            <Badge className={getStatusColor(issue.status)}>
                              {issue.status}
                            </Badge>
                          </div>
                          <p className="text-gray-600">{issue.description}</p>
                          {issue.resolutionNotes && (
                            <p className="text-sm text-green-600 mt-2">
                              ✓ {issue.resolutionNotes}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-6 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <MapPin className="size-4" />
                          {issue.location.address}
                        </div>
                        <div className="ml-auto">
                          Resolved {issue.resolvedAt && formatDistanceToNow(issue.resolvedAt, { addSuffix: true })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}