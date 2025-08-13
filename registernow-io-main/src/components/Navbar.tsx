import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Calendar, User, LogOut, Plus, List } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const Navbar = () => {
  const { user, signOut } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <Calendar className="h-6 w-6" />
            EventHub
          </Link>

          <div className="flex items-center gap-4">
            <Link to="/events">
              <Button variant={isActive('/events') ? 'default' : 'ghost'}>
                Events
              </Button>
            </Link>

            {user ? (
              <>
                <Link to="/my-registrations">
                  <Button variant={isActive('/my-registrations') ? 'default' : 'ghost'}>
                    <List className="h-4 w-4 mr-2" />
                    My Registrations
                  </Button>
                </Link>
                
                <Link to="/create-event">
                  <Button variant={isActive('/create-event') ? 'default' : 'ghost'}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Event
                  </Button>
                </Link>

                <Button
                  variant="ghost"
                  onClick={signOut}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </>
            ) : (
              <Link to="/auth">
                <Button>
                  <User className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;