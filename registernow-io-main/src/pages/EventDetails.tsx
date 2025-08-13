import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users, ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isRegistering, setIsRegistering] = useState(false);

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },
  });

  const { data: registration } = useQuery({
    queryKey: ['registration', id, user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('registrations')
        .select('*')
        .eq('event_id', id)
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const registerMutation = useMutation({
    mutationFn: async () => {
      if (!user || !event) throw new Error('User not authenticated');
      
      const { error } = await supabase
        .from('registrations')
        .insert([{ user_id: user.id, event_id: event.id }]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: "Registration successful",
        description: "You have been registered for this event.",
      });
      queryClient.invalidateQueries({ queryKey: ['registration', id, user?.id] });
      queryClient.invalidateQueries({ queryKey: ['event', id] });
    },
    onError: (error: any) => {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      if (!user || !registration) throw new Error('No registration found');
      
      const { error } = await supabase
        .from('registrations')
        .delete()
        .eq('id', registration.id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: "Registration cancelled",
        description: "Your registration has been cancelled.",
      });
      queryClient.invalidateQueries({ queryKey: ['registration', id, user?.id] });
      queryClient.invalidateQueries({ queryKey: ['event', id] });
    },
    onError: (error: any) => {
      toast({
        title: "Cancellation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleRegister = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    setIsRegistering(true);
    await registerMutation.mutateAsync();
    setIsRegistering(false);
  };

  const handleCancel = async () => {
    setIsRegistering(true);
    await cancelMutation.mutateAsync();
    setIsRegistering(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading event details...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Event not found</h1>
          <Button onClick={() => navigate('/events')}>Back to Events</Button>
        </div>
      </div>
    );
  }

  const isEventFull = event.max_capacity && event.current_registrations >= event.max_capacity;
  const isEventPast = new Date(event.start_date) < new Date();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/events')}
          className="mb-6 flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-3xl mb-2">{event.title}</CardTitle>
                    <Badge variant={isEventPast ? "secondary" : "default"}>
                      {isEventPast ? "Past Event" : "Upcoming Event"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-5 w-5" />
                    <div>
                      <p className="font-medium">
                        {format(new Date(event.start_date), 'PPPP')}
                      </p>
                      <p className="text-sm">
                        {format(new Date(event.start_date), 'p')} - {format(new Date(event.end_date), 'p')}
                      </p>
                    </div>
                  </div>
                  
                  {event.location && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-5 w-5" />
                      <p>{event.location}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-5 w-5" />
                    <p>
                      {event.current_registrations || 0} registered
                      {event.max_capacity ? ` (${event.max_capacity} max)` : ''}
                    </p>
                  </div>

                  {event.description && (
                    <div className="mt-6">
                      <h3 className="text-lg font-semibold mb-2">Description</h3>
                      <p className="text-muted-foreground whitespace-pre-wrap">{event.description}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Registration</CardTitle>
                <CardDescription>
                  {registration ? 'You are registered for this event' : 'Register to attend this event'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!user ? (
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      You need to sign in to register for events.
                    </p>
                    <Button 
                      onClick={() => navigate('/auth')}
                      className="w-full"
                    >
                      Sign In to Register
                    </Button>
                  </div>
                ) : registration ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-green-800 font-medium">✓ You're registered!</p>
                      <p className="text-green-600 text-sm">
                        Registered on {format(new Date(registration.registered_at), 'PPP')}
                      </p>
                    </div>
                    {!isEventPast && (
                      <Button 
                        variant="destructive"
                        onClick={handleCancel}
                        disabled={isRegistering}
                        className="w-full"
                      >
                        {isRegistering ? 'Cancelling...' : 'Cancel Registration'}
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {isEventPast ? (
                      <p className="text-muted-foreground">This event has already ended.</p>
                    ) : isEventFull ? (
                      <p className="text-muted-foreground">This event is fully booked.</p>
                    ) : (
                      <Button 
                        onClick={handleRegister}
                        disabled={isRegistering}
                        className="w-full"
                      >
                        {isRegistering ? 'Registering...' : 'Register for Event'}
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;