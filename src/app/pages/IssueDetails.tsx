import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import { Separator } from '../components/ui/separator';
import { MapPin, TrendingUp, Calendar, ArrowLeft, User, MessageCircle, ThumbsUp, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

export default function IssueDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { getIssueById, upvoteIssue, addComment, citizenVerifyResolution } = useData();
  const navigate = useNavigate();

  const [commentText, setCommentText] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [showVerificationForm, setShowVerificationForm] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  const issue = getIssueById(id || '');

  if (!issue) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-500 mb-4">Issue not found</p>
            <Link to="/citizen">
              <Button>Go to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const hasUpvoted = issue.upvotedBy.includes(user.id);

  const handleUpvote = () => {
    upvoteIssue(issue.id, user.id);
    toast.success(hasUpvoted ? 'Upvote removed' : 'Issue upvoted!');
  };

  const handleAddComment = () => {
    if (!commentText.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    addComment(issue.id, user.id, user.name, commentText);
    setCommentText('');
    toast.success('Comment added!');
  };

  const handleVerifyResolution = (verified: boolean) => {
    if (!verificationNotes.trim()) {
      toast.error('Please enter verification notes');
      return;
    }

    console.log('Verifying resolution:', { issueId: issue.id, userId: user.id, verified, notes: verificationNotes });
    citizenVerifyResolution(issue.id, user.id, verified, verificationNotes);
    setVerificationNotes('');
    setShowVerificationForm(false);
    
    if (verified) {
      toast.success('✓ Issue marked as SOLVED! Status updated to Resolved.');
    } else {
      toast.error('✗ Issue marked as NOT SOLVED. Sent back to department for further action.');
    }
  };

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

  const statusTimeline = [
    { status: 'pending', label: 'Reported', active: true },
    { status: 'acknowledged', label: 'Acknowledged', active: issue.status !== 'pending' && issue.status !== 'rejected' },
    { status: 'in-progress', label: 'In Progress', active: issue.status === 'in-progress' || issue.status === 'resolved' },
    { status: 'resolved', label: 'Resolved', active: issue.status === 'resolved' },
  ];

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
            <Link to="/track">
              <Button variant="ghost">Track Issues</Button>
            </Link>
            <Link to="/community">
              <Button variant="ghost">Community</Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Link to="/track" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="size-4 mr-2" />
          Back to Track Issues
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Issue Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold mb-3">{issue.title}</h1>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={getStatusColor(issue.status)}>
                        {issue.status.replace('-', ' ')}
                      </Badge>
                      <Badge variant="outline">
                        {getCategoryLabel(issue.category)}
                      </Badge>
                      <Badge variant="outline">
                        {issue.department.toUpperCase()} Dept.
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant={hasUpvoted ? "default" : "outline"}
                    onClick={handleUpvote}
                    className="ml-4"
                  >
                    <ThumbsUp className={`size-4 mr-2 ${hasUpvoted ? 'fill-current' : ''}`} />
                    {issue.upvotes}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-700">{issue.description}</p>
                </div>

                {issue.images && issue.images.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Images</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {issue.images.map((img, i) => (
                        <img
                          key={i}
                          src={img}
                          alt={`Issue ${i + 1}`}
                          className="w-full h-48 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-6 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <User className="size-4" />
                    <span>Reported by {issue.userName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4" />
                    <span>{format(issue.createdAt, 'MMM dd, yyyy')}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="size-4" />
                  <span>{issue.location.address}</span>
                </div>
              </CardContent>
            </Card>

            {/* Status Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Progress Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {statusTimeline.map((item, index) => (
                    <div key={item.status} className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`size-8 rounded-full flex items-center justify-center ${
                          item.active ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'
                        }`}>
                          {item.active ? '✓' : index + 1}
                        </div>
                        {index < statusTimeline.length - 1 && (
                          <div className={`w-0.5 h-12 ${item.active ? 'bg-blue-600' : 'bg-gray-200'}`} />
                        )}
                      </div>
                      <div className="flex-1 pt-1">
                        <p className={`font-medium ${item.active ? 'text-gray-900' : 'text-gray-400'}`}>
                          {item.label}
                        </p>
                        {item.active && (
                          <p className="text-sm text-gray-500">
                            {formatDistanceToNow(issue.updatedAt, { addSuffix: true })}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {issue.status === 'resolved' && issue.resolutionNotes && (
                  <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <h4 className="font-semibold text-green-900 mb-2">Resolution Details</h4>
                    <p className="text-sm text-green-800">{issue.resolutionNotes}</p>
                    {issue.resolvedAt && (
                      <p className="text-xs text-green-600 mt-2">
                        Resolved on {format(issue.resolvedAt, 'MMM dd, yyyy')}
                      </p>
                    )}
                  </div>
                )}
                
                {issue.status === 'pending-verification' && issue.userId === user.id && (
                  <div className="mt-6 p-4 bg-orange-50 border-2 border-orange-300 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="size-6 text-orange-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-orange-900 mb-2">⚠️ Action Required: Verify Resolution</h4>
                        <p className="text-sm text-orange-800 mb-4">
                          The department has marked this issue as resolved. Please check if the issue has been fixed and confirm below.
                        </p>
                        {issue.resolutionNotes && (
                          <div className="mb-4 p-3 bg-white rounded border border-orange-200">
                            <p className="text-sm font-medium text-gray-700 mb-1">Department's Resolution Notes:</p>
                            <p className="text-sm text-gray-600">{issue.resolutionNotes}</p>
                          </div>
                        )}
                        <div className="space-y-3">
                          <Textarea
                            placeholder="Please provide your feedback (required)..."
                            value={verificationNotes}
                            onChange={(e) => setVerificationNotes(e.target.value)}
                            rows={3}
                            className="border-2"
                          />
                          <div className="grid grid-cols-2 gap-3">
                            <Button
                              onClick={() => handleVerifyResolution(true)}
                              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-6 text-base"
                              size="lg"
                            >
                              <CheckCircle className="size-5 mr-2" />
                              ✓ Issue Solved
                            </Button>
                            <Button
                              onClick={() => handleVerifyResolution(false)}
                              variant="destructive"
                              className="font-semibold py-6 text-base"
                              size="lg"
                            >
                              <XCircle className="size-5 mr-2" />
                              ✗ Not Solved
                            </Button>
                          </div>
                          <p className="text-xs text-orange-700 text-center mt-2">
                            ℹ️ Only issues confirmed as "Solved" will be counted as officially resolved
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Comments */}
            <Card>
              <CardHeader>
                <CardTitle>Comments & Updates</CardTitle>
                <CardDescription>
                  Community feedback and official updates
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {issue.comments.map((comment) => (
                  <div key={comment.id} className="border-l-4 border-blue-200 pl-4 py-2">
                    <div className="flex items-center gap-2 mb-1">
                      <User className="size-4 text-gray-500" />
                      <span className="font-medium">{comment.userName}</span>
                      <span className="text-sm text-gray-500">
                        {formatDistanceToNow(comment.createdAt, { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-gray-700">{comment.text}</p>
                  </div>
                ))}

                {issue.comments.length === 0 && (
                  <p className="text-center text-gray-500 py-4">No comments yet</p>
                )}

                <Separator />

                <div className="space-y-3">
                  <Textarea
                    placeholder="Add a comment or feedback..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    rows={3}
                  />
                  <Button onClick={handleAddComment}>
                    <MessageCircle className="size-4 mr-2" />
                    Add Comment
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Issue Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Status</p>
                  <Badge className={getStatusColor(issue.status)}>
                    {issue.status.replace('-', ' ')}
                  </Badge>
                </div>

                <Separator />

                <div>
                  <p className="text-sm text-gray-500 mb-1">Category</p>
                  <p className="font-medium">{getCategoryLabel(issue.category)}</p>
                </div>

                <Separator />

                <div>
                  <p className="text-sm text-gray-500 mb-1">Assigned Department</p>
                  <p className="font-medium">{issue.department.toUpperCase()}</p>
                </div>

                <Separator />

                <div>
                  <p className="text-sm text-gray-500 mb-1">Community Support</p>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="size-4 text-blue-600" />
                    <span className="font-medium">{issue.upvotes} upvotes</span>
                  </div>
                </div>

                <Separator />

                <div>
                  <p className="text-sm text-gray-500 mb-1">Reported</p>
                  <p className="font-medium">{format(issue.createdAt, 'MMM dd, yyyy')}</p>
                  <p className="text-sm text-gray-500">
                    {formatDistanceToNow(issue.createdAt, { addSuffix: true })}
                  </p>
                </div>

                <Separator />

                <div>
                  <p className="text-sm text-gray-500 mb-1">Last Updated</p>
                  <p className="font-medium">{format(issue.updatedAt, 'MMM dd, yyyy')}</p>
                  <p className="text-sm text-gray-500">
                    {formatDistanceToNow(issue.updatedAt, { addSuffix: true })}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Location</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-2 mb-3">
                  <MapPin className="size-4 text-gray-500 mt-1" />
                  <div>
                    <p className="text-sm font-medium">{issue.location.address}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Coordinates: {issue.location.lat.toFixed(6)}, {issue.location.lng.toFixed(6)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}