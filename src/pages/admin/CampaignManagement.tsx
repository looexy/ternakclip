import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { formatCurrency } from "@/lib/utils";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  Edit,
  Pause,
  Play,
  Trash2,
  ArrowLeft,
  Megaphone,
  Users,
  Eye,
  DollarSign
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Campaign {
  id: string;
  title: string;
  brand?: string;
  influencerName?: string;
  description: string;
  reward?: number;
  minViews?: number;
  minEligibleViews?: number;
  deadline?: string;
  endDate?: string;
  status: 'ACTIVE' | 'PAUSED' | 'DRAFT' | 'COMPLETED' | 'CANCELLED' | 'active' | 'paused' | 'ended' | 'draft';
  budget?: number;
  totalBudget?: number;
  spentBudget?: number;
  paidBudget?: number;
  rate?: number;
  ratePer1kViews?: number;
  platform?: string;
  allowedPlatforms?: string[];
  submissions: number;
  totalViews: number;
  createdAt: string;
}

const CampaignManagement = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const data = await api.get('/campaigns');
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

  const handleStatusChange = async (campaignId: string, status: 'active' | 'paused' | 'ended') => {
    try {
      // Map frontend status to backend status
      const backendStatus = status === 'active' ? 'ACTIVE' :
        status === 'paused' ? 'PAUSED' :
          'COMPLETED';
      await api.patch(`/campaigns/${campaignId}/status`, { status: backendStatus });
      toast({
        title: 'Success',
        description: `Campaign status updated to ${status}`,
      });
      loadCampaigns();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update status',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteDialog) return;

    try {
      await api.delete(`/campaigns/${deleteDialog}`);
      toast({
        title: 'Deleted',
        description: 'Campaign telah dihapus',
      });
      setDeleteDialog(null);
      loadCampaigns();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete',
        variant: 'destructive',
      });
    }
  };

  const activeCampaigns = campaigns.filter(c => c.status === 'ACTIVE' || c.status === 'active');
  const pausedCampaigns = campaigns.filter(c => c.status === 'PAUSED' || c.status === 'paused');
  const endedCampaigns = campaigns.filter(c =>
    c.status === 'COMPLETED' || c.status === 'CANCELLED' || c.status === 'ended'
  );
  const draftCampaigns = campaigns.filter(c => c.status === 'DRAFT' || c.status === 'draft');

  const getDaysLeft = (deadline?: string) => {
    if (!deadline) return 'No deadline';
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? `${diffDays} days` : 'Expired';
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <Link to="/admin">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold mb-1.5">Campaign Management</h1>
            <p className="text-sm text-muted-foreground">Kelola semua campaign</p>
          </div>
          <Link to="/admin/campaigns/create">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Campaign
            </Button>
          </Link>
        </div>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">
            All ({campaigns.length})
          </TabsTrigger>
          <TabsTrigger value="draft">
            Draft ({draftCampaigns.length})
          </TabsTrigger>
          <TabsTrigger value="active">
            Active ({activeCampaigns.length})
          </TabsTrigger>
          <TabsTrigger value="paused">
            Paused ({pausedCampaigns.length})
          </TabsTrigger>
          <TabsTrigger value="ended">
            Ended ({endedCampaigns.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-3">
          {campaigns.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm text-muted-foreground">No campaigns found</p>
            </div>
          ) : (
            campaigns.map(campaign => (
              <CampaignCard
                key={campaign.id}
                campaign={campaign}
                onStatusChange={handleStatusChange}
                onDelete={() => setDeleteDialog(campaign.id)}
                getDaysLeft={getDaysLeft}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="draft" className="space-y-3">
          {draftCampaigns.map(campaign => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onStatusChange={handleStatusChange}
              onDelete={() => setDeleteDialog(campaign.id)}
              getDaysLeft={getDaysLeft}
            />
          ))}
        </TabsContent>

        <TabsContent value="active" className="space-y-3">
          {activeCampaigns.map(campaign => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onStatusChange={handleStatusChange}
              onDelete={() => setDeleteDialog(campaign.id)}
              getDaysLeft={getDaysLeft}
            />
          ))}
        </TabsContent>

        <TabsContent value="paused" className="space-y-3">
          {pausedCampaigns.map(campaign => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onStatusChange={handleStatusChange}
              onDelete={() => setDeleteDialog(campaign.id)}
              getDaysLeft={getDaysLeft}
            />
          ))}
        </TabsContent>

        <TabsContent value="ended" className="space-y-3">
          {endedCampaigns.map(campaign => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onStatusChange={handleStatusChange}
              onDelete={() => setDeleteDialog(campaign.id)}
              getDaysLeft={getDaysLeft}
            />
          ))}
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!deleteDialog} onOpenChange={() => setDeleteDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Campaign?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the campaign.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
};

const CampaignCard = ({
  campaign,
  onStatusChange,
  onDelete,
  getDaysLeft
}: {
  campaign: Campaign;
  onStatusChange: (id: string, status: 'active' | 'paused' | 'ended') => void;
  onDelete: () => void;
  getDaysLeft: (deadline?: string) => string;
}) => {
  const statusConfig: Record<string, { color: string; label: string }> = {
    ACTIVE: { color: "bg-emerald-500/20 text-emerald-400", label: "Active" },
    active: { color: "bg-emerald-500/20 text-emerald-400", label: "Active" },
    PAUSED: { color: "bg-yellow-500/20 text-yellow-400", label: "Paused" },
    paused: { color: "bg-yellow-500/20 text-yellow-400", label: "Paused" },
    DRAFT: { color: "bg-blue-500/20 text-blue-400", label: "Draft" },
    draft: { color: "bg-blue-500/20 text-blue-400", label: "Draft" },
    COMPLETED: { color: "bg-gray-500/20 text-gray-400", label: "Completed" },
    CANCELLED: { color: "bg-red-500/20 text-red-400", label: "Cancelled" },
    ended: { color: "bg-gray-500/20 text-gray-400", label: "Ended" }
  };

  const config = statusConfig[campaign.status] || { color: "bg-gray-500/20 text-gray-400", label: campaign.status };
  const totalBudget = campaign.totalBudget || campaign.budget || 0;
  const spentBudget = campaign.paidBudget || campaign.spentBudget || 0;
  const budgetUsed = totalBudget > 0 ? (spentBudget / totalBudget) * 100 : 0;

  return (
    <Card variant="glass">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-medium text-base">{campaign.title}</h3>
              <Badge className={config.color}>{config.label}</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">{campaign.influencerName || campaign.brand || 'N/A'}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div>
                <p className="text-muted-foreground">Rate per 1K</p>
                <p className="font-medium">{formatCurrency(campaign.ratePer1kViews || campaign.rate)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Min Views</p>
                <p className="font-medium">{(campaign.minEligibleViews || campaign.minViews || 0).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Submissions</p>
                <p className="font-medium">{campaign.submissions || 0}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Deadline</p>
                <p className="font-medium">{getDaysLeft(campaign.endDate || campaign.deadline)}</p>
              </div>
            </div>

            {totalBudget > 0 && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Budget</span>
                  <span className="font-medium">
                    {formatCurrency(spentBudget)} / {formatCurrency(totalBudget)}
                  </span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div
                    className="bg-emerald-400 h-2 rounded-full"
                    style={{ width: `${Math.min(budgetUsed, 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 pt-3 border-t border-border/50">
          {(campaign.status === 'ACTIVE' || campaign.status === 'active') ? (
            <Button size="sm" variant="outline" onClick={() => onStatusChange(campaign.id, 'paused')}>
              <Pause className="w-3 h-3 mr-1" />
              Pause
            </Button>
          ) : (campaign.status === 'PAUSED' || campaign.status === 'paused') ? (
            <Button size="sm" variant="outline" onClick={() => onStatusChange(campaign.id, 'active')}>
              <Play className="w-3 h-3 mr-1" />
              Resume
            </Button>
          ) : (campaign.status === 'DRAFT' || campaign.status === 'draft') ? (
            <Button size="sm" variant="outline" onClick={() => onStatusChange(campaign.id, 'active')}>
              <Play className="w-3 h-3 mr-1" />
              Activate
            </Button>
          ) : null}
          {campaign.status !== 'COMPLETED' && campaign.status !== 'CANCELLED' && campaign.status !== 'ended' && (
            <Button size="sm" variant="outline" onClick={() => onStatusChange(campaign.id, 'ended')}>
              End Campaign
            </Button>
          )}
          <Button size="sm" variant="destructive" onClick={onDelete}>
            <Trash2 className="w-3 h-3 mr-1" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default CampaignManagement;

