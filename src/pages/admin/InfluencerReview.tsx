import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  ExternalLink,
  Mail,
  MessageSquare,
  Send,
  Clock
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

const InfluencerReview = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [influencers, setInfluencers] = useState<any[]>([]);
  const [selectedInfluencer, setSelectedInfluencer] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED'>('all');

  useEffect(() => {
    loadInfluencers();
  }, [filter]);

  const loadInfluencers = async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const data = await api.get(`/admin/influencers${params}`);
      setInfluencers(data.influencers);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load influencer applications',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    if (!confirm('Are you sure you want to approve this influencer application?')) {
      return;
    }

    try {
      setProcessing(true);
      await api.post(`/admin/influencers/${id}/approve`);
      toast({
        title: 'Application Approved',
        description: 'The influencer has been verified and can now create campaigns.',
      });
      await loadInfluencers();
      if (selectedInfluencer?.id === id) {
        setSelectedInfluencer(null);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to approve application',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (id: string) => {
    if (!rejectionReason.trim()) {
      toast({
        title: 'Rejection Reason Required',
        description: 'Please provide a reason for rejection',
        variant: 'destructive',
      });
      return;
    }

    if (!confirm('Are you sure you want to reject this influencer application?')) {
      return;
    }

    try {
      setProcessing(true);
      await api.post(`/admin/influencers/${id}/reject`, { reason: rejectionReason });
      toast({
        title: 'Application Rejected',
        description: 'The influencer has been notified of the rejection.',
      });
      setRejectionReason('');
      await loadInfluencers();
      if (selectedInfluencer?.id === id) {
        setSelectedInfluencer(null);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to reject application',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      PENDING_REVIEW: { variant: 'default' as const, label: 'Pending Review', icon: Clock },
      VERIFIED: { variant: 'default' as const, label: 'Verified', icon: CheckCircle2 },
      REJECTED: { variant: 'destructive' as const, label: 'Rejected', icon: XCircle },
    };
    const config = variants[status] || { variant: 'outline' as const, label: status, icon: null };
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        {Icon && <Icon className="w-3 h-3" />}
        {config.label}
      </Badge>
    );
  };

  const getContactIcon = (method: string) => {
    switch (method) {
      case 'WHATSAPP':
        return <MessageSquare className="w-4 h-4" />;
      case 'EMAIL':
        return <Mail className="w-4 h-4" />;
      case 'TELEGRAM':
        return <Send className="w-4 h-4" />;
      default:
        return <Mail className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold mb-1.5">Influencer Applications</h1>
        <p className="text-sm text-muted-foreground">Review and approve influencer applications</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* List */}
        <div className="lg:col-span-1 space-y-4">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="PENDING_REVIEW">Pending</TabsTrigger>
              <TabsTrigger value="VERIFIED">Verified</TabsTrigger>
              <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="space-y-2">
            {influencers.length === 0 ? (
              <Card variant="glass">
                <CardContent className="p-6 text-center text-sm text-muted-foreground">
                  No applications found
                </CardContent>
              </Card>
            ) : (
              influencers.map((influencer) => (
                <Card
                  key={influencer.id}
                  variant="glass"
                  className={`cursor-pointer transition-all hover:border-foreground/30 ${
                    selectedInfluencer?.id === influencer.id ? 'border-foreground/50 bg-foreground/5' : ''
                  }`}
                  onClick={() => setSelectedInfluencer(influencer)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm mb-1">{influencer.influencerName}</h3>
                        <p className="text-xs text-muted-foreground">{influencer.user?.email}</p>
                      </div>
                      {getStatusBadge(influencer.status)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-2">
                      <p>Type: {influencer.influencerType}</p>
                      <p>Primary: {influencer.primaryPlatform}</p>
                      <p className="mt-1">
                        Submitted: {new Date(influencer.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Detail */}
        <div className="lg:col-span-2">
          {selectedInfluencer ? (
            <Card variant="glass">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl font-display mb-2">
                      {selectedInfluencer.influencerName}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(selectedInfluencer.status)}
                      <Badge variant="outline">{selectedInfluencer.influencerType}</Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* User Info */}
                <div>
                  <h3 className="text-sm font-semibold mb-2">User Information</h3>
                  <div className="space-y-1 text-sm">
                    <p><span className="text-muted-foreground">Email:</span> {selectedInfluencer.user?.email}</p>
                    <p><span className="text-muted-foreground">Name:</span> {selectedInfluencer.user?.name}</p>
                    <p><span className="text-muted-foreground">Joined:</span> {new Date(selectedInfluencer.user?.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <Separator />

                {/* Platform Info */}
                <div>
                  <h3 className="text-sm font-semibold mb-2">Platform Information</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Platforms:</span>{' '}
                      {selectedInfluencer.platformsOwned.map((p: string) => (
                        <Badge key={p} variant="outline" className="ml-1">
                          {p.charAt(0).toUpperCase() + p.slice(1)}
                        </Badge>
                      ))}
                    </div>
                    <p><span className="text-muted-foreground">Primary:</span> {selectedInfluencer.primaryPlatform}</p>
                    <p>
                      <span className="text-muted-foreground">Channel URL:</span>{' '}
                      <a 
                        href={selectedInfluencer.channelUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:underline inline-flex items-center gap-1"
                      >
                        {selectedInfluencer.channelUrl}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </p>
                    {selectedInfluencer.followerCount && (
                      <p><span className="text-muted-foreground">Followers:</span> {selectedInfluencer.followerCount.toLocaleString()}</p>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Intent */}
                <div>
                  <h3 className="text-sm font-semibold mb-2">Reason for Creating Campaigns</h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {selectedInfluencer.reasonForCampaigns}
                  </p>
                </div>

                {selectedInfluencer.estimatedBudget && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="text-sm font-semibold mb-2">Estimated Budget</h3>
                      <p className="text-sm">{selectedInfluencer.estimatedBudget}</p>
                    </div>
                  </>
                )}

                <Separator />

                {/* Contact */}
                <div>
                  <h3 className="text-sm font-semibold mb-2">Contact Information</h3>
                  <div className="space-y-1 text-sm">
                    <p><span className="text-muted-foreground">Contact Person:</span> {selectedInfluencer.contactPersonName}</p>
                    <p className="flex items-center gap-2">
                      <span className="text-muted-foreground">Contact Method:</span>
                      <span className="flex items-center gap-1">
                        {getContactIcon(selectedInfluencer.preferredContactMethod)}
                        {selectedInfluencer.preferredContactMethod}
                      </span>
                    </p>
                    <p><span className="text-muted-foreground">Contact Detail:</span> {selectedInfluencer.contactDetail}</p>
                  </div>
                </div>

                {/* Optional Proof */}
                {(selectedInfluencer.analyticsScreenshot || selectedInfluencer.mediaKitUrl) && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="text-sm font-semibold mb-2">Proof / Additional Info</h3>
                      <div className="space-y-2 text-sm">
                        {selectedInfluencer.analyticsScreenshot && (
                          <p>
                            <span className="text-muted-foreground">Analytics:</span>{' '}
                            <a 
                              href={selectedInfluencer.analyticsScreenshot} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-primary hover:underline inline-flex items-center gap-1"
                            >
                              View Screenshot
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </p>
                        )}
                        {selectedInfluencer.mediaKitUrl && (
                          <p>
                            <span className="text-muted-foreground">Media Kit:</span>{' '}
                            <a 
                              href={selectedInfluencer.mediaKitUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-primary hover:underline inline-flex items-center gap-1"
                            >
                              View Media Kit
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </p>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* Rejection Reason if rejected */}
                {selectedInfluencer.status === 'REJECTED' && selectedInfluencer.rejectionReason && (
                  <>
                    <Separator />
                    <Alert variant="destructive">
                      <XCircle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Rejection Reason:</strong> {selectedInfluencer.rejectionReason}
                      </AlertDescription>
                    </Alert>
                  </>
                )}

                {/* Actions */}
                {selectedInfluencer.status === 'PENDING_REVIEW' && (
                  <>
                    <Separator />
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="rejectionReason">Rejection Reason (if rejecting)</Label>
                        <Textarea
                          id="rejectionReason"
                          placeholder="Provide a clear reason for rejection..."
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          rows={3}
                        />
                      </div>
                      <div className="flex gap-3">
                        <Button
                          variant="default"
                          onClick={() => handleApprove(selectedInfluencer.id)}
                          disabled={processing}
                          className="flex-1"
                        >
                          {processing ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin mr-2" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4 mr-2" />
                              Approve
                            </>
                          )}
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => handleReject(selectedInfluencer.id)}
                          disabled={processing || !rejectionReason.trim()}
                          className="flex-1"
                        >
                          {processing ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin mr-2" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card variant="glass">
              <CardContent className="p-12 text-center text-muted-foreground">
                Select an application to view details
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default InfluencerReview;


