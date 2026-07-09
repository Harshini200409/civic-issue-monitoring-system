import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useData, IssueStatus, Department } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { LogOut, MapPin, Calendar, TrendingUp, CheckCircle, Clock, AlertCircle, User } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { toast } from 'sonner';

export default function DepartmentDashboard() {
  const { user, logout, setDepartmentType } = useAuth();
  const { issues, updateIssueStatus } = useData();
  const navigate = useNavigate();

  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<IssueStatus>('acknowledged');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  // Debug logging
  useEffect(() => {
    if (user && user.role === 'department') {
      console.log('=== Department Dashboard Debug ===');
      console.log('Current User:', user);
      console.log('User Department Type:', user.departmentType);
      console.log('Total Issues in System:', issues.length);
      console.log('All Issues:', issues.map(i => ({ 
        id: i.id, 
        title: i.title, 
        department: i.department, 
        assignedToDepartment: i.assignedToDepartment,
        status: i.status 
      })));
      
      const filtered = issues.filter(
        issue => issue.department === user.departmentType && issue.assignedToDepartment
      );
      console.log('Filtered Issues for Department:', filtered.length);
      console.log('Filtered Issues:', filtered);
    }
  }, [user, issues]);

  useEffect(() => {
    if (!user || user.role !== 'department') {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user || user.role !== 'department') {
    return null;
  }

  // Filter issues for this department that are assigned
  const departmentIssues = issues.filter(
    issue => issue.department === user.departmentType && issue.assignedToDepartment
  );

  const stats = {
    total: departmentIssues.length,
    pending: departmentIssues.filter(i => i.status === 'pending' || i.status === 'acknowledged').length,
    inProgress: departmentIssues.filter(i => i.status === 'in-progress').length,
    pendingVerification: departmentIssues.filter(i => i.status === 'pending-verification').length,
    resolved: departmentIssues.filter(i => i.status === 'resolved').length,
  };

  const groupedIssues = {
    new: departmentIssues.filter(i => i.status === 'pending' || i.status === 'acknowledged'),
    inProgress: departmentIssues.filter(i => i.status === 'in-progress'),
    pendingVerification: departmentIssues.filter(i => i.status === 'pending-verification'),
    resolved: departmentIssues.filter(i => i.status === 'resolved'),
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleUpdateStatus = (issueId: string) => {
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;

    setSelectedIssue(issueId);
    setNewStatus(issue.status);
    setResolutionNotes('');
    setDialogOpen(true);
  };

  const handleSaveChanges = () => {
    if (!selectedIssue) return;

    updateIssueStatus(selectedIssue, newStatus, resolutionNotes);
    toast.success('Issue status updated successfully');
    
    setDialogOpen(false);
    setSelectedIssue(null);
    setResolutionNotes('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
      case 'acknowledged':
        return 'bg-yellow-100 text-yellow-800';
      case 'in-progress':
        return 'bg-purple-100 text-purple-800';
      case 'pending-verification':
        return 'bg-blue-100 text-blue-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  const renderIssueCard = (issue: any) => (
    <Card key={issue.id} className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{issue.title}</CardTitle>
            <CardDescription className="mt-1">
              <div className="flex items-center gap-2 text-sm">
                <User className="size-4" />
                {issue.userName}
              </div>
            </CardDescription>
          </div>
          <Badge className={getStatusColor(issue.status)}>
            {getStatusLabel(issue.status)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-gray-600">{issue.description}</p>
        
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <MapPin className="size-4" />
          {issue.location.address}
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Calendar className="size-4" />
          Reported {formatDistanceToNow(issue.createdAt, { addSuffix: true })}
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <TrendingUp className="size-4" />
          {issue.upvotes} upvotes
        </div>

        {issue.resolutionNotes && (
          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm font-medium text-blue-900">Resolution Notes:</p>
            <p className="text-sm text-blue-800 mt-1">{issue.resolutionNotes}</p>
          </div>
        )}

        <div className="flex gap-2 pt-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/issue/${issue.id}`)}
            className="flex-1"
          >
            View Details
          </Button>
          <Button
            size="sm"
            onClick={() => handleUpdateStatus(issue.id)}
            className="flex-1"
          >
            Update Status
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <Link to="/" className="text-xl font-semibold">
                CivicReport Department
              </Link>
              <p className="text-sm text-gray-600">
                {user.name}
              </p>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="size-4 mr-2" />
              Logout
            </Button>
          </div>
          <div className="max-w-xs">
            <Label className="text-xs text-gray-600">Switch Department</Label>
            <Select 
              value={user.departmentType} 
              onValueChange={(value) => {
                setDepartmentType(value as Department);
                toast.success(`Switched to ${value.charAt(0).toUpperCase() + value.slice(1)} Department`);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="roads">Roads Department</SelectItem>
                <SelectItem value="sanitation">Sanitation Department</SelectItem>
                <SelectItem value="water">Water Department</SelectItem>
                <SelectItem value="electricity">Electricity Department</SelectItem>
                <SelectItem value="drainage">Drainage Department</SelectItem>
                <SelectItem value="general">General Department</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Debug Information */}
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm font-medium text-yellow-900 mb-2">Debug Information:</p>
          <div className="text-xs text-yellow-800 space-y-1">
            <p><strong>Logged in as:</strong> {user.name}</p>
            <p><strong>Your Department:</strong> {user.departmentType}</p>
            <p><strong>Total System Issues:</strong> {issues.length}</p>
            <p><strong>Issues for your department:</strong> {departmentIssues.length}</p>
            <details className="mt-2">
              <summary className="cursor-pointer font-medium">View all issues in system</summary>
              <div className="mt-2 max-h-40 overflow-y-auto">
                {issues.map(i => (
                  <div key={i.id} className="text-xs py-1 border-b border-yellow-200">
                    <strong>{i.title}</strong> - Dept: {i.department}, Assigned: {i.assignedToDepartment ? 'Yes' : 'No'}
                  </div>
                ))}
              </div>
            </details>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Issues</CardDescription>
              <CardTitle className="text-3xl">{stats.total}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>New</CardDescription>
              <CardTitle className="text-3xl text-yellow-600">{stats.pending}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>In Progress</CardDescription>
              <CardTitle className="text-3xl text-purple-600">{stats.inProgress}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Pending Verification</CardDescription>
              <CardTitle className="text-3xl text-blue-600">{stats.pendingVerification}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Resolved</CardDescription>
              <CardTitle className="text-3xl text-green-600">{stats.resolved}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Issues Tabs */}
        <Tabs defaultValue="new" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="new" className="flex items-center gap-2">
              <AlertCircle className="size-4" />
              New ({groupedIssues.new.length})
            </TabsTrigger>
            <TabsTrigger value="inProgress" className="flex items-center gap-2">
              <Clock className="size-4" />
              In Progress ({groupedIssues.inProgress.length})
            </TabsTrigger>
            <TabsTrigger value="pendingVerification" className="flex items-center gap-2">
              <CheckCircle className="size-4" />
              Pending Verification ({groupedIssues.pendingVerification.length})
            </TabsTrigger>
            <TabsTrigger value="resolved" className="flex items-center gap-2">
              <CheckCircle className="size-4" />
              Resolved ({groupedIssues.resolved.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="new" className="mt-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groupedIssues.new.length > 0 ? (
                groupedIssues.new.map(renderIssueCard)
              ) : (
                <p className="text-gray-500 col-span-full text-center py-8">
                  No new issues assigned to your department
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="inProgress" className="mt-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groupedIssues.inProgress.length > 0 ? (
                groupedIssues.inProgress.map(renderIssueCard)
              ) : (
                <p className="text-gray-500 col-span-full text-center py-8">
                  No issues currently in progress
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="pendingVerification" className="mt-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groupedIssues.pendingVerification.length > 0 ? (
                groupedIssues.pendingVerification.map(renderIssueCard)
              ) : (
                <p className="text-gray-500 col-span-full text-center py-8">
                  No issues pending citizen verification
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="resolved" className="mt-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groupedIssues.resolved.length > 0 ? (
                groupedIssues.resolved.map(renderIssueCard)
              ) : (
                <p className="text-gray-500 col-span-full text-center py-8">
                  No resolved issues yet
                </p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Update Status Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Issue Status</DialogTitle>
            <DialogDescription>
              Change the status and add notes for this issue
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Status</Label>
              <Select value={newStatus} onValueChange={(value) => setNewStatus(value as IssueStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="acknowledged">Acknowledged</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Mark as Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Notes {newStatus === 'resolved' && '(Required for resolution)'}</Label>
              <Textarea
                placeholder="Add notes about the status update or resolution details..."
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                rows={4}
              />
            </div>

            {newStatus === 'resolved' && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-900 font-medium">
                  ℹ️ Note: The issue will be marked as "Pending Verification" and the citizen will be asked to confirm if the issue is resolved.
                </p>
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSaveChanges} className="flex-1">
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}