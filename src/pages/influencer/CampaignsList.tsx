import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft,
  Plus,
  Eye,
  DollarSign,
  Video,
  Calendar
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const CampaignsList = () => {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const data = await api.get('/influencer/campaigns');
      setCampaigns(data.campaigns || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load campaigns',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const activeCampaigns = campaigns.filter(c => c.status === 'active');
  const pausedCampaigns = campaigns.filter(c => c.status === 'paused');
  const endedCampaigns = campaigns.filter(c => c.status === 'ended');

  const getDaysLeft = (deadline: string) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? `${diffDays} days` : 'Expired';
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <Link to="/influencer">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold mb-1.5">My Campaigns</h1>
            <p className="text-sm text-muted-foreground">Monitor semua campaign Anda</p>
          </div>
          <Link to="/influencer/campaigns/create">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Campaign
            </Button>
          </Link>
        </div>
      </div>

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">
            Active ({activeCampaigns.length})
          </TabsTrigger>
          <TabsTrigger value="paused">
            Paused ({pausedCampaigns.length})
          </TabsTrigger>
          <TabsTrigger value="ended">
            Ended ({endedCampaigns.length})
          </TabsTrigger>
          <TabsTrigger value="all">
            All ({campaigns.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-3">
          {activeCampaigns.map(campaign => (
            <CampaignCard key={campaign.id} campaign={campaign} getDaysLeft={getDaysLeft} />
          ))}
        </TabsContent>

        <TabsContent value="paused" className="space-y-3">
          {pausedCampaigns.map(campaign => (
            <CampaignCard key={campaign.id} campaign={campaign} getDaysLeft={getDaysLeft} />
          ))}
        </TabsContent>

        <TabsContent value="ended" className="space-y-3">
          {endedCampaigns.map(campaign => (
            <CampaignCard key={campaign.id} campaign={campaign} getDaysLeft={getDaysLeft} />
          ))}
        </TabsContent>

        <TabsContent value="all" className="space-y-3">
          {campaigns.map(campaign => (
            <CampaignCard key={campaign.id} campaign={campaign} getDaysLeft={getDaysLeft} />
          ))}
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
};

const CampaignCard = ({ campaign, getDaysLeft }: { campaign: any; getDaysLeft: (d: string) => string }) => {
  const statusConfig = {
    active: { color: "bg-emerald-500/20 text-emerald-400", label: "Active" },
    paused: { color: "bg-yellow-500/20 text-yellow-400", label: "Paused" },
    ended: { color: "bg-gray-500/20 text-gray-400", label: "Ended" }
  };

  const config = statusConfig[campaign.status as keyof typeof statusConfig];
  const budgetUsage = campaign.budget > 0 ? (campaign.spentBudget / campaign.budget) * 100 : 0;

  return (
    <Link to={`/influencer/campaigns/${campaign.id}`}>
      <Card variant="glass" className="hover:border-border transition-colors cursor-pointer">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-medium text-base">{campaign.title}</h3>
                <Badge className={config.color}>{config.label}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{campaign.brand}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Clips</p>
                  <p className="font-medium">{campaign.submissions || 0}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Views</p>
                  <p className="font-medium">{(campaign.totalViews || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Budget</p>
                  <p className="font-medium">
                    ${(campaign.spentBudget || 0).toFixed(2)} / ${campaign.budget.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Deadline</p>
                  <p className="font-medium">{getDaysLeft(campaign.deadline)}</p>
                </div>
              </div>

              {campaign.budget > 0 && (
                <div className="mt-3">
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className="bg-emerald-400 h-2 rounded-full" 
                      style={{ width: `${Math.min(budgetUsage, 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default CampaignsList;

