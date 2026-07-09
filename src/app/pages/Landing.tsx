import { Link } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { MapPin, Camera, Bell, Users, BarChart3, Shield } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="size-8 text-blue-600" />
            <span className="text-xl font-semibold">CivicReport</span>
          </div>
          <div className="flex gap-3">
            <Link to="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link to="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl font-bold mb-6 leading-tight">
              Report Civic Issues,
              <br />
              <span className="text-blue-600">Track Solutions</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              A crowd-sourced digital platform that enables citizens to report civic problems
              and track their resolution in real-time. Making cities better, together.
            </p>
            <div className="flex gap-4">
              <Link to="/register">
                <Button size="lg" className="text-lg px-8">
                  Report an Issue
                </Button>
              </Link>
              <Link to="/community">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  Explore Issues
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative">
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1576330291966-2b3482e0bd87?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwaW5mcmFzdHJ1Y3R1cmUlMjB1cmJhbiUyMGRldmVsb3BtZW50fGVufDF8fHx8MTc3MzA0MTQ1N3ww&ixlib=rb-4.1.0&q=80&w=1080"
              alt="City Infrastructure"
              className="rounded-lg shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20 bg-white">
        <h2 className="text-4xl font-bold text-center mb-4">How It Works</h2>
        <p className="text-xl text-gray-600 text-center mb-12 max-w-2xl mx-auto">
          Simple, transparent, and effective civic issue management
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <div className="size-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Camera className="size-6 text-blue-600" />
              </div>
              <CardTitle>Report Issues</CardTitle>
              <CardDescription>
                Take a photo, add location and description. Submit civic issues in seconds.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="size-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Bell className="size-6 text-green-600" />
              </div>
              <CardTitle>Track Progress</CardTitle>
              <CardDescription>
                Get real-time updates on your report status from submission to resolution.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="size-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="size-6 text-purple-600" />
              </div>
              <CardTitle>Community Impact</CardTitle>
              <CardDescription>
                Upvote issues, add feedback, and help prioritize what matters most.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1587400873558-dfac934a6051?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWFydHBob25lJTIwcmVwb3J0aW5nJTIwbW9iaWxlJTIwYXBwfGVufDF8fHx8MTc3MzA0MTQ1OHww&ixlib=rb-4.1.0&q=80&w=1080"
              alt="Mobile Reporting"
              className="rounded-lg shadow-xl"
            />
          </div>
          <div>
            <h2 className="text-4xl font-bold mb-6">For Citizens</h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                <MapPin className="size-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-2">Automatic Location Tagging</h3>
                  <p className="text-gray-600">
                    GPS-enabled location tracking ensures accurate reporting and faster response.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <Camera className="size-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-2">Image Upload Support</h3>
                  <p className="text-gray-600">
                    Upload multiple photos to provide clear evidence of civic issues.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <Bell className="size-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-2">Real-Time Notifications</h3>
                  <p className="text-gray-600">
                    Stay updated with status changes from acknowledgment to resolution.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Admin Features */}
      <section className="container mx-auto px-4 py-20 bg-white">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold mb-6">For Administrators</h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                <BarChart3 className="size-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-2">Advanced Analytics</h3>
                  <p className="text-gray-600">
                    Monitor trends, response times, and department performance with detailed insights.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <MapPin className="size-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-2">Automated Routing</h3>
                  <p className="text-gray-600">
                    Issues are automatically assigned to relevant departments based on category.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <Users className="size-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-2">Department Management</h3>
                  <p className="text-gray-600">
                    Coordinate across multiple departments with centralized task management.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div>
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1696041757950-62e2c030283b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21tdW5pdHklMjBwZW9wbGUlMjBjb29wZXJhdGlvbnxlbnwxfHx8fDE3NzMwNDE0NTh8MA&ixlib=rb-4.1.0&q=80&w=1080"
              alt="Community Cooperation"
              className="rounded-lg shadow-xl"
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="bg-blue-600 rounded-2xl p-12 text-white">
          <h2 className="text-4xl font-bold text-center mb-12">Platform Impact</h2>
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold mb-2">10K+</div>
              <div className="text-blue-100">Issues Reported</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">8.5K+</div>
              <div className="text-blue-100">Issues Resolved</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">5K+</div>
              <div className="text-blue-100">Active Citizens</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">72hrs</div>
              <div className="text-blue-100">Avg Response Time</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Make a Difference?</h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of citizens working together to make our cities better
          </p>
          <Link to="/register">
            <Button size="lg" className="text-lg px-12">
              Get Started Today
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2026 CivicReport. Empowering citizens, improving cities.</p>
        </div>
      </footer>
    </div>
  );
}
