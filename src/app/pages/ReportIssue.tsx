import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useData, IssueCategory, Department } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Camera, MapPin, Upload, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { LanguageSelector } from '../components/LanguageSelector';

export default function ReportIssue() {
  const { user } = useAuth();
  const { addIssue } = useData();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>('other');
  const [address, setAddress] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [isGeolocationAvailable, setIsGeolocationAvailable] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Check if geolocation is available and not blocked by permissions policy
  useEffect(() => {
    const checkGeolocationAvailability = async () => {
      if (!navigator.geolocation) {
        setIsGeolocationAvailable(false);
        return;
      }

      // Try to check if geolocation is blocked by permissions policy
      try {
        if (navigator.permissions) {
          const permissionStatus = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
          setIsGeolocationAvailable(permissionStatus.state !== 'denied');
        }
      } catch (err) {
        // If permissions API fails, test with actual geolocation call
        navigator.geolocation.getCurrentPosition(
          () => {
            setIsGeolocationAvailable(true);
          },
          (error) => {
            // If error message contains "permissions policy", geolocation is blocked
            if (error.message.includes('permissions policy')) {
              setIsGeolocationAvailable(false);
            }
          },
          { timeout: 100, maximumAge: Infinity }
        );
      }
    };

    checkGeolocationAvailability();
  }, []);

  // Auto-detect location on component mount (only if available)
  useEffect(() => {
    const autoDetectLocation = async () => {
      if (!user || !navigator.geolocation || !isGeolocationAvailable) {
        return;
      }

      // Check permissions first (if Permissions API is available)
      if (navigator.permissions) {
        try {
          const permissionStatus = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
          
          // Only auto-detect if permission is already granted
          if (permissionStatus.state === 'granted') {
            setIsGettingLocation(true);
            
            navigator.geolocation.getCurrentPosition(
              (position) => {
                const { latitude, longitude } = position.coords;
                setCoordinates({ lat: latitude, lng: longitude });
                
                const addressText = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
                setAddress(addressText);
                setIsGettingLocation(false);
                toast.success(t('report.locationDetected'));
              },
              (error) => {
                setIsGettingLocation(false);
                console.warn('Auto-geolocation skipped:', error.message);
              },
              {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 60000
              }
            );
          }
        } catch (err) {
          console.warn('Geolocation permission check not available');
        }
      }
    };

    autoDetectLocation();
  }, [user, t, isGeolocationAvailable]);

  if (!user) {
    return null;
  }

  const categoryToDepartment: Record<IssueCategory, Department> = {
    'pothole': 'roads',
    'garbage': 'sanitation',
    'water-leakage': 'water',
    'streetlight': 'electricity',
    'drainage': 'drainage',
    'other': 'general',
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      // In a real app, upload to server/storage
      // For demo, we'll use placeholder images
      const newImages = Array.from(files).map((file, i) => 
        `https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400&h=300&fit=crop&crop=entropy&q=80`
      );
      setImages([...images, ...newImages]);
      toast.success(`${files.length} ${t('report.imagesAdded')}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !description || !address) {
      toast.error(t('report.fillRequired'));
      return;
    }

    // Use real coordinates if available, otherwise use mock ones
    const lat = coordinates?.lat || 40.7128 + (Math.random() - 0.5) * 0.1;
    const lng = coordinates?.lng || -74.0060 + (Math.random() - 0.5) * 0.1;

    addIssue({
      title,
      description,
      category,
      status: 'pending',
      location: { address, lat, lng },
      images,
      userId: user.id,
      userName: user.name,
      department: categoryToDepartment[category],
    });

    toast.success(t('report.successSubmit'));
    navigate('/track');
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error(t('report.locationDenied'));
      return;
    }

    setIsGettingLocation(true);
    toast.info(t('report.gettingLocation'));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoordinates({ lat: latitude, lng: longitude });
        
        const addressText = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        setAddress(addressText);
        setIsGettingLocation(false);
        toast.success(t('report.locationDetected'));
      },
      (error) => {
        setIsGettingLocation(false);
        
        // Better error logging
        console.error('Geolocation error details:', {
          code: error.code,
          message: error.message,
          errorName: error.name || 'GeolocationPositionError'
        });
        
        // Handle different error types
        switch (error.code) {
          case 1: // PERMISSION_DENIED
            toast.error(t('report.locationDenied'));
            break;
          case 2: // POSITION_UNAVAILABLE
            toast.error(t('report.locationError'));
            break;
          case 3: // TIMEOUT
            toast.error(t('report.locationError'));
            break;
          default:
            toast.error(t('report.locationError'));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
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
            <Link to="/track">
              <Button variant="ghost">{t('header.track')}</Button>
            </Link>
            <Link to="/community">
              <Button variant="ghost">{t('header.community')}</Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Link to="/citizen" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="size-4 mr-2" />
          {t('report.backToDashboard')}
        </Link>

        <Card>
          <CardHeader>
            <CardTitle>{t('report.title')}</CardTitle>
            <CardDescription>
              {t('report.subtitle')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div>
                <Label htmlFor="title">{t('report.issueTitle')} *</Label>
                <Input
                  id="title"
                  placeholder={t('report.issueTitlePlaceholder')}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              {/* Category */}
              <div>
                <Label htmlFor="category">{t('report.category')} *</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as IssueCategory)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pothole">{t('category.pothole')}</SelectItem>
                    <SelectItem value="garbage">{t('category.garbage')}</SelectItem>
                    <SelectItem value="water-leakage">{t('category.waterLeakage')}</SelectItem>
                    <SelectItem value="streetlight">{t('category.streetlight')}</SelectItem>
                    <SelectItem value="drainage">{t('category.drainage')}</SelectItem>
                    <SelectItem value="other">{t('category.other')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">{t('report.description')} *</Label>
                <Textarea
                  id="description"
                  placeholder={t('report.descriptionPlaceholder')}
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              {/* Location */}
              <div>
                <Label htmlFor="address">{t('report.locationAddress')} *</Label>
                <div className="flex gap-2">
                  <Input
                    id="address"
                    placeholder={t('report.addressPlaceholder')}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleUseCurrentLocation}
                    disabled={isGettingLocation || !isGeolocationAvailable}
                    title={!isGeolocationAvailable ? 'GPS is not available in this environment' : 'Use my current location'}
                  >
                    {isGettingLocation ? (
                      <span className="animate-spin">...</span>
                    ) : (
                      <>
                        <MapPin className="size-4 mr-2" />
                        {t('report.useGPS')}
                      </>
                    )}
                  </Button>
                </div>
                {!isGeolocationAvailable ? (
                  <p className="text-sm text-amber-600 mt-1">
                    ⚠️ GPS is not available. Please enter your address manually.
                  </p>
                ) : (
                  <p className="text-sm text-gray-500 mt-1">
                    {t('report.locationHelp')}
                  </p>
                )}
                {coordinates && (
                  <p className="text-xs text-green-600 mt-1">
                    📍 Lat: {coordinates.lat.toFixed(6)}, Lng: {coordinates.lng.toFixed(6)}
                  </p>
                )}
              </div>

              {/* Image Upload */}
              <div>
                <Label htmlFor="images">{t('report.uploadImages')}</Label>
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <input
                    id="images"
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <label htmlFor="images" className="cursor-pointer">
                    <Camera className="size-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-sm text-gray-600 mb-2">
                      {t('report.uploadPrompt')}
                    </p>
                    <p className="text-xs text-gray-500">
                      {t('report.uploadInfo')}
                    </p>
                  </label>
                </div>
                {images.length > 0 && (
                  <div className="mt-4 flex gap-2 flex-wrap">
                    {images.map((img, i) => (
                      <div key={i} className="relative w-24 h-24">
                        <img
                          src={img}
                          alt={`Upload ${i + 1}`}
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                          className="absolute -top-2 -right-2 size-6 bg-red-500 text-white rounded-full text-xs"
                        >
                          ×
                          </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Department Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>{t('report.autoRouting')}:</strong> {t('report.sentToDepartment')}{' '}
                  <strong>{t(`dept.${categoryToDepartment[category]}`)}</strong> {t('report.department')}
                </p>
              </div>

              {/* Submit */}
              <div className="flex gap-3">
                <Button type="submit" className="flex-1">
                  <Upload className="size-4 mr-2" />
                  {t('report.submit')}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/citizen')}>
                  {t('report.cancel')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}