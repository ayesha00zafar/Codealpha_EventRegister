import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Users, Plus, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const Index = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-20 px-4 text-center">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            EventHub
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Discover amazing events, connect with your community, and create unforgettable experiences. 
            Join thousands of event-goers and organizers on our platform.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/events">
              <Button size="lg" className="flex items-center gap-2">
                Browse Events
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            {user ? (
              <Link to="/create-event">
                <Button variant="outline" size="lg" className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Create Event
                </Button>
              </Link>
            ) : (
              <Link to="/auth">
                <Button variant="outline" size="lg">
                  Sign Up
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-muted/50">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose EventHub?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardHeader>
                <Calendar className="h-12 w-12 mx-auto mb-4 text-primary" />
                <CardTitle>Easy Event Discovery</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Find events that match your interests with our intuitive search and filtering system.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <Users className="h-12 w-12 mx-auto mb-4 text-primary" />
                <CardTitle>Simple Registration</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Register for events with just a few clicks and manage all your registrations in one place.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <Plus className="h-12 w-12 mx-auto mb-4 text-primary" />
                <CardTitle>Create & Organize</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Host your own events with our powerful creation tools and reach your target audience.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 text-center">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold mb-6">Ready to Get Started?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join our community today and start discovering amazing events in your area.
          </p>
          {user ? (
            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/events">
                <Button size="lg">Browse Events</Button>
              </Link>
              <Link to="/my-registrations">
                <Button variant="outline" size="lg">My Registrations</Button>
              </Link>
            </div>
          ) : (
            <Link to="/auth">
              <Button size="lg">Sign Up Now</Button>
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Index;
