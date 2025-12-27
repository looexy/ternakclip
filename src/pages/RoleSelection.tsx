import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Users, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const RoleSelection = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'clipper' | 'influencer' | null>(null);

  const handleRoleSelection = async (role: 'clipper' | 'influencer') => {
    if (loading) return;

    setSelectedRole(role);
    setLoading(true);

    try {
      if (role === 'clipper') {
        // Set user role to clipper and redirect
        await api.post('/auth/set-role', { role: 'clipper' });
        await refreshUser();
        toast({
          title: 'Welcome, Clipper!',
          description: 'You can now start submitting clips and earning rewards.',
        });
        navigate('/dashboard');
      } else if (role === 'influencer') {
        // Check if user already has influencer profile
        try {
          const statusData = await api.get('/influencer/status');
          if (statusData.status === 'VERIFIED') {
            // Already verified, go to influencer dashboard
            navigate('/influencer');
          } else if (statusData.status === 'PENDING_REVIEW') {
            // Pending review, show status page
            navigate('/influencer/onboarding?status=pending');
          } else {
            // Not applied yet, go to onboarding
            navigate('/influencer/onboarding');
          }
        } catch (error) {
          // No influencer profile yet, go to onboarding
          navigate('/influencer/onboarding');
        }
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to set role',
        variant: 'destructive',
      });
      setSelectedRole(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-foreground/3 blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[300px] h-[300px] rounded-full bg-foreground/2 blur-[100px] animate-pulse-slow" style={{ animationDelay: "2s" }} />
      </div>

      <div className="w-full max-w-2xl relative z-10">
        <Card variant="glass" className="animate-slide-up">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-display mb-2">
              Choose Your Path
            </CardTitle>
            <CardDescription>
              Select how you want to use Ternak Klip
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 pt-6">
            {/* Clipper Option */}
            <Card
              className={`cursor-pointer transition-all hover:border-foreground/30 ${selectedRole === 'clipper' ? 'border-foreground/50 bg-foreground/5' : ''
                }`}
              onClick={() => handleRoleSelection('clipper')}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-display font-semibold mb-1">Become a Clipper</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Create and submit clips for campaigns. Earn money based on views and performance.
                    </p>
                    <ul className="text-xs text-muted-foreground space-y-1 mb-4">
                      <li>• Submit clips to active campaigns</li>
                      <li>• Earn based on views and performance</li>
                      <li>• Get paid when your clips are approved</li>
                      <li>• Start earning immediately</li>
                    </ul>
                    <Button
                      variant={selectedRole === 'clipper' ? 'default' : 'outline'}
                      className="w-full"
                      disabled={loading}
                    >
                      {loading && selectedRole === 'clipper' ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Setting up...
                        </>
                      ) : (
                        <>
                          Choose Clipper
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Influencer Option */}
            <Card
              className={`cursor-pointer transition-all hover:border-foreground/30 ${selectedRole === 'influencer' ? 'border-foreground/50 bg-foreground/5' : ''
                }`}
              onClick={() => handleRoleSelection('influencer')}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <Users className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-display font-semibold mb-1">Become an Influencer</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Create paid campaigns for clippers. Get your content created and distributed.
                    </p>
                    <ul className="text-xs text-muted-foreground space-y-1 mb-4">
                      <li>• Create and fund clipping campaigns</li>
                      <li>• Set your own rates and requirements</li>
                      <li>• Get clips created for your brand</li>
                      <li>• Requires verification (quick review)</li>
                    </ul>
                    <Button
                      variant={selectedRole === 'influencer' ? 'default' : 'outline'}
                      className="w-full"
                      disabled={loading}
                    >
                      {loading && selectedRole === 'influencer' ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Setting up...
                        </>
                      ) : (
                        <>
                          Choose Influencer
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <p className="text-center text-xs text-muted-foreground mt-6">
              You can switch between roles later in your account settings
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RoleSelection;


