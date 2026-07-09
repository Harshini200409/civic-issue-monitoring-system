import { Link, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { MapPin, FileText, Users, LogOut, Plus, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { LanguageSelector } from '../components/LanguageSelector';
import { useEffect } from 'react';

export default function CitizenDashboard() {
  const { user, logout } = useAuth();
  const { getIssuesByUser } = useData();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  const myIssues = getIssuesByUser(user.id);
  const pendingIssues = myIssues.filter(i => i.status === 'pending').length;
  const resolvedIssues = myIssues.filter(i => i.status === 'resolved').length;
  const inProgressIssues = myIssues.filter(i => i.status === 'in-progress' || i.status === 'acknowledged').length;
  const pendingVerificationIssues = myIssues.filter(i => i.status === 'pending-verification').length;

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

  const handleLogout = () => {
    logout();
    navigate('/');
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
            <LanguageSelector />
            <Link to="/citizen">
              <Button variant="ghost">{t('header.dashboard')}</Button>
            </Link>
            <Link to="/report">
              <Button variant="ghost">{t('header.report')}</Button>
            </Link>
            <Link to="/track">
              <Button variant="ghost">{t('header.track')}</Button>
            </Link>
            <Link to="/community">
              <Button variant="ghost">{t('header.community')}</Button>
            </Link>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="size-4 mr-2" />
              {t('header.logout')}
            </Button>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{t('dashboard.welcome')}, {user.name}!</h1>
          <p className="text-gray-600">{t('dashboard.subtitle')}</p>
        </div>

        {/* Pending Verification Alert */}
        {pendingVerificationIssues > 0 && (
          <Card className="mb-8 border-2 border-orange-300 bg-orange-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="size-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="size-6 text-orange-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-orange-900 mb-2">
                    ⚠️ Action Required: {pendingVerificationIssues} {pendingVerificationIssues === 1 ? 'Issue' : 'Issues'} Awaiting Verification
                  </h3>
                  <p className="text-orange-800 mb-4">
                    The department has marked {pendingVerificationIssues === 1 ? 'an issue' : 'some issues'} as resolved. 
                    Please verify whether {pendingVerificationIssues === 1 ? 'it has' : 'they have'} been fixed.
                  </p>
                  <Link to="/track">
                    <Button className="bg-orange-600 hover:bg-orange-700">
                      <CheckCircle className="size-4 mr-2" />
                      Verify {pendingVerificationIssues === 1 ? 'Issue' : 'Issues'} Now
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>{t('dashboard.totalReports')}</CardDescription>
              <CardTitle className="text-3xl">{myIssues.length}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-500 flex items-center gap-1">
                <FileText className="size-4" />
                {t('dashboard.allTime')}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>{t('dashboard.pending')}</CardDescription>
              <CardTitle className="text-3xl text-yellow-600">{pendingIssues}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-500">{t('dashboard.awaitingReview')}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>{t('dashboard.inProgress')}</CardDescription>
              <CardTitle className="text-3xl text-purple-600">{inProgressIssues}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-500">{t('dashboard.beingAddressed')}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>{t('dashboard.resolved')}</CardDescription>
              <CardTitle className="text-3xl text-green-600">{resolvedIssues}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-500">{t('dashboard.successfullyFixed')}</div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Link to="/report" className="block">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <div className="size-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Plus className="size-6 text-blue-600" />
                </div>
                <CardTitle>{t('dashboard.reportNewIssue')}</CardTitle>
                <CardDescription>
                  {t('dashboard.reportNewIssueDesc')}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/track" className="block">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <div className="size-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <MapPin className="size-6 text-purple-600" />
                </div>
                <CardTitle>{t('dashboard.trackMyIssues')}</CardTitle>
                <CardDescription>
                  {t('dashboard.trackMyIssuesDesc')}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/community" className="block">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <div className="size-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="size-6 text-green-600" />
                </div>
                <CardTitle>{t('dashboard.communityFeed')}</CardTitle>
                <CardDescription>
                  {t('dashboard.communityFeedDesc')}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>

        {/* Recent Issues */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.recentReports')}</CardTitle>
            <CardDescription>{t('dashboard.latestIssues')}</CardDescription>
          </CardHeader>
          <CardContent>
            {myIssues.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="size-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">{t('dashboard.noIssues')}</p>
                <Link to="/report">
                  <Button>{t('dashboard.reportFirst')}</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {myIssues.slice(0, 5).map((issue) => (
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
                        <div className="flex items-center gap-1">
                          <MapPin className="size-4" />
                          {issue.location.address}
                        </div>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="size-4" />
                          {issue.upvotes} {t('dashboard.upvotes')}
                        </div>
                        <div className="ml-auto">
                          {formatDistanceToNow(issue.createdAt, { addSuffix: true })}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}