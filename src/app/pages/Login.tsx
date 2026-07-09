import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Shield } from 'lucide-react';
import { toast } from 'sonner';
import { LanguageSelector } from '../components/LanguageSelector';
import { emailService } from '../services/emailService';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDepartmentSelect, setShowDepartmentSelect] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<'roads' | 'sanitation' | 'water' | 'electricity' | 'drainage' | 'general'>('roads');
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Pass department type if it's a department login
      const isDeptLogin = email.includes('dept') || email.includes('department');
      const user = await login(email, password, isDeptLogin ? selectedDepartment : undefined);
      
      // Send email notification
      await emailService.sendLoginNotification(email, user.name);
      
      toast.success(t('auth.loginSuccess'));
      
      // Redirect based on role
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'department') {
        navigate('/department');
      } else {
        navigate('/citizen');
      }
    } catch (error) {
      toast.error(t('auth.loginError'));
    } finally {
      setLoading(false);
    }
  };

  const handleDepartmentLogin = () => {
    setShowDepartmentSelect(true);
    setEmail('department@demo.com');
    setPassword('dept123');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <Shield className="size-10 text-blue-600" />
            <span className="text-2xl font-semibold">CivicReport</span>
          </Link>
          <div className="flex justify-center mt-4">
            <LanguageSelector />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('auth.welcomeBack')}</CardTitle>
            <CardDescription>{t('auth.signInMessage')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email">{t('auth.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="password">{t('auth.password')}</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {showDepartmentSelect && (
                <div>
                  <Label htmlFor="department">Select Department</Label>
                  <Select value={selectedDepartment} onValueChange={(value) => setSelectedDepartment(value as any)}>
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
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t('auth.signingIn') : t('auth.signIn')}
              </Button>
            </form>

            <div className="mt-6 space-y-4">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">{t('auth.demoAccounts')}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEmail('citizen@demo.com');
                    setPassword('demo123');
                    setShowDepartmentSelect(false);
                  }}
                >
                  {t('auth.citizenDemo')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEmail('admin@demo.com');
                    setPassword('admin123');
                    setShowDepartmentSelect(false);
                  }}
                >
                  {t('auth.adminDemo')}
                </Button>
              </div>
              
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleDepartmentLogin}
              >
                Government Department
              </Button>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-xs text-blue-800">
                  <strong>Tip:</strong> Click "Government Department" button and select your department from the dropdown that appears above.
                </p>
              </div>
            </div>

            <div className="mt-6 text-center text-sm">
              {t('auth.noAccount')}{' '}
              <Link to="/register" className="text-blue-600 hover:underline">
                {t('auth.signUp')}
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}