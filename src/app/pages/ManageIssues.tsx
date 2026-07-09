import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useData, IssueStatus, Department } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { MapPin, Search, Filter, Edit, ArrowLeft, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

export default function ManageIssues() {
  const { user } = useAuth();
  const { issues, updateIssueStatus, updateIssueDepartment, assignIssueToDepartment } = useData();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<IssueStatus>('pending');
  const [newDepartment, setNewDepartment] = useState<Department>('general');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user || user.role !== 'admin') {
    return null;
  }

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         issue.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDepartment = departmentFilter === 'all' || issue.department === departmentFilter;
    const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const groupedByStatus = {
    pending: filteredIssues.filter(i => i.status === 'pending'),
    active: filteredIssues.filter(i => i.status === 'acknowledged' || i.status === 'in-progress'),
    resolved: filteredIssues.filter(i => i.status === 'resolved'),
    rejected: filteredIssues.filter(i => i.status === 'rejected'),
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

  const handleUpdateIssue = (issueId: string) => {
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;

    setSelectedIssue(issueId);
    setNewStatus(issue.status);
    setNewDepartment(issue.department);
    setResolutionNotes('');
    setDialogOpen(true);
  };

  const handleSaveChanges = () => {
    if (!selectedIssue) return;

    const issue = issues.find(i => i.id === selectedIssue);
    if (!issue) return;

    if (newStatus !== issue.status) {
      updateIssueStatus(selectedIssue, newStatus, resolutionNotes);
      toast.success('Issue status updated successfully');
    }

    if (newDepartment !== issue.department) {
      updateIssueDepartment(selectedIssue, newDepartment);
      toast.success('Department reassigned successfully');
    }

    setDialogOpen(false);
    setSelectedIssue(null);
  };

  const handleAssignToDepartment = (issueId: string) => {
    assignIssueToDepartment(issueId);
    toast.success('Issue assigned to department successfully');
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
            <Link to="/admin/analytics">
              <Button variant="ghost">Analytics</Button>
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
          <h1 className="text-3xl font-bold mb-2">Manage Issues</h1>
          <p className="text-gray-600">Review, update, and assign civic issues to departments</p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                <Input
                  placeholder="Search issues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger>
                  <Filter className="size-4 mr-2" />
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  <SelectItem value="roads">ROADS</SelectItem>
                  <SelectItem value="sanitation">SANITATION</SelectItem>
                  <SelectItem value="water">WATER</SelectItem>
                  <SelectItem value="electricity">ELECTRICITY</SelectItem>
                  <SelectItem value="drainage">DRAINAGE</SelectItem>
                  <SelectItem value="general">GENERAL</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="acknowledged">Acknowledged</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList>
            <TabsTrigger value="pending">
              Pending ({groupedByStatus.pending.length})
            </TabsTrigger>
            <TabsTrigger value="active">
              Active ({groupedByStatus.active.length})
            </TabsTrigger>
            <TabsTrigger value="resolved">
              Resolved ({groupedByStatus.resolved.length})
            </TabsTrigger>
            <TabsTrigger value="all">
              All ({filteredIssues.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <div className="space-y-4">
              {groupedByStatus.pending.map((issue) => (
                <Card key={issue.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{issue.title}</h3>
                          <Badge className={getStatusColor(issue.status)}>
                            {issue.status}
                          </Badge>
                          <Badge variant="outline">
                            {issue.department.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-gray-600 mb-3">{issue.description}</p>
                        <div className="flex items-center gap-6 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <MapPin className="size-4" />
                            {issue.location.address}
                          </div>
                          <div>Reported by {issue.userName}</div>
                          <div>{formatDistanceToNow(issue.createdAt, { addSuffix: true })}</div>
                          <div>{issue.upvotes} upvotes</div>
                        </div>
                      </div>
                      <div className="ml-4 flex gap-2">
                        <Link to={`/issue/${issue.id}`}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                        <Button size="sm" onClick={() => handleUpdateIssue(issue.id)}>
                          <Edit className="size-4 mr-2" />
                          Update
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {groupedByStatus.pending.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <p className="text-gray-500">No pending issues</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="active">
            <div className="space-y-4">
              {groupedByStatus.active.map((issue) => (
                <Card key={issue.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{issue.title}</h3>
                          <Badge className={getStatusColor(issue.status)}>
                            {issue.status.replace('-', ' ')}
                          </Badge>
                          <Badge variant="outline">
                            {issue.department.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-gray-600 mb-3">{issue.description}</p>
                        <div className="flex items-center gap-6 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <MapPin className="size-4" />
                            {issue.location.address}
                          </div>
                          <div>Reported by {issue.userName}</div>
                          <div>{formatDistanceToNow(issue.createdAt, { addSuffix: true })}</div>
                        </div>
                      </div>
                      <div className="ml-4 flex gap-2">
                        <Link to={`/issue/${issue.id}`}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                        <Button size="sm" onClick={() => handleUpdateIssue(issue.id)}>
                          <Edit className="size-4 mr-2" />
                          Update
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {groupedByStatus.active.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <p className="text-gray-500">No active issues</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="resolved">
            <div className="space-y-4">
              {groupedByStatus.resolved.map((issue) => (
                <Card key={issue.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{issue.title}</h3>
                          <Badge className={getStatusColor(issue.status)}>
                            {issue.status}
                          </Badge>
                          <Badge variant="outline">
                            {issue.department.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-gray-600 mb-2">{issue.description}</p>
                        {issue.resolutionNotes && (
                          <p className="text-sm text-green-600 mb-3">
                            ✓ Resolution: {issue.resolutionNotes}
                          </p>
                        )}
                        <div className="flex items-center gap-6 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <MapPin className="size-4" />
                            {issue.location.address}
                          </div>
                          <div>Resolved {issue.resolvedAt && formatDistanceToNow(issue.resolvedAt, { addSuffix: true })}</div>
                        </div>
                      </div>
                      <Link to={`/issue/${issue.id}`}>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {groupedByStatus.resolved.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <p className="text-gray-500">No resolved issues</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="all">
            <div className="space-y-4">
              {filteredIssues.map((issue) => (
                <Card key={issue.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{issue.title}</h3>
                          <Badge className={getStatusColor(issue.status)}>
                            {issue.status.replace('-', ' ')}
                          </Badge>
                          <Badge variant="outline">
                            {issue.department.toUpperCase()}
                          </Badge>
                          {issue.assignedToDepartment && (
                            <Badge className="bg-green-100 text-green-800">
                              ✓ Assigned
                            </Badge>
                          )}
                        </div>
                        <p className="text-gray-600 mb-3">{issue.description}</p>
                        <div className="flex items-center gap-6 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <MapPin className="size-4" />
                            {issue.location.address}
                          </div>
                          <div>Reported by {issue.userName}</div>
                          <div>{formatDistanceToNow(issue.createdAt, { addSuffix: true })}</div>
                        </div>
                      </div>
                      <div className="ml-4 flex gap-2">
                        <Link to={`/issue/${issue.id}`}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                        {!issue.assignedToDepartment && (
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => handleAssignToDepartment(issue.id)}
                          >
                            <Send className="size-4 mr-2" />
                            Assign to Dept
                          </Button>
                        )}
                        <Button size="sm" onClick={() => handleUpdateIssue(issue.id)}>
                          <Edit className="size-4 mr-2" />
                          Update
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Update Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Update Issue</DialogTitle>
            <DialogDescription>
              Change the status or reassign to a different department
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={newStatus} onValueChange={(v) => setNewStatus(v as IssueStatus)}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="acknowledged">Acknowledged</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="department">Department</Label>
              <Select value={newDepartment} onValueChange={(v) => setNewDepartment(v as Department)}>
                <SelectTrigger id="department">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="roads">ROADS</SelectItem>
                  <SelectItem value="sanitation">SANITATION</SelectItem>
                  <SelectItem value="water">WATER</SelectItem>
                  <SelectItem value="electricity">ELECTRICITY</SelectItem>
                  <SelectItem value="drainage">DRAINAGE</SelectItem>
                  <SelectItem value="general">GENERAL</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(newStatus === 'resolved' || newStatus === 'rejected') && (
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Add resolution details or rejection reason..."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  rows={4}
                />
              </div>
            )}

            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveChanges}>
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}