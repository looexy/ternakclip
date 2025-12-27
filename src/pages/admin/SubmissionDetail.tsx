import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { formatCurrency } from "@/lib/utils";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Flag,
  Eye,
  ThumbsUp,
  Clock,
  User,
  Mail,
  ExternalLink
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const SubmissionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submission, setSubmission] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [rejectReason, setRejectReason] = useState("");
  const [flagReason, setFlagReason] = useState("");

  useEffect(() => {
    if (id) {
      loadSubmission();
    }
  }, [id]);

  const loadSubmission = async () => {
    try {
      setLoading(true);
      const data = await api.get(`/submissions/${id}`);
      setSubmission(data.submission);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load submission',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await api.patch(`/submissions/${id}/approve`, { status: 'approved' });
      toast({
        title: 'Approved',
        description: 'Submission telah di-approve',
      });
      navigate('/admin/submissions');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to approve',
        variant: 'destructive',
      });
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast({
        title: 'Error',
        description: 'Alasan rejection harus diisi',
        variant: 'destructive',
      });
      return;
    }

    try {
      await api.patch(`/submissions/${id}/approve`, { status: 'rejected', reason: rejectReason });
      toast({
        title: 'Rejected',
        description: 'Submission telah di-reject',
      });
      navigate('/admin/submissions');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to reject',
        variant: 'destructive',
      });
    }
  };

  const handleFlag = async () => {
    if (!flagReason.trim()) {
      toast({
        title: 'Error',
        description: 'Alasan flag harus diisi',
        variant: 'destructive',
      });
      return;
    }

    try {
      await api.patch(`/submissions/${id}/flag`, { flagged: true, reason: flagReason });
      toast({
        title: 'Flagged',
        description: 'Submission telah di-flag',
      });
      loadSubmission();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to flag',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!submission) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Submission not found</p>
          <Link to="/admin/submissions">
            <Button variant="outline" className="mt-4">
              Back to Queue
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const statusConfig = {
    pending: { color: "bg-yellow-500/20 text-yellow-400", label: "Pending" },
    approved: { color: "bg-emerald-500/20 text-emerald-400", label: "Approved" },
    rejected: { color: "bg-red-500/20 text-red-400", label: "Rejected" }
  };

  const config = statusConfig[submission.status as keyof typeof statusConfig] || {
    color: "bg-gray-500/20 text-gray-400",
    label: submission.status || "Unknown"
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <Link to="/admin/submissions">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Queue
          </Button>
        </Link>
        <h1 className="text-2xl font-display font-bold mb-1.5">Submission Detail</h1>
        <p className="text-sm text-muted-foreground">Review detail submission untuk validasi</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-4">
          {/* Video Preview */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-base font-display">Video Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <img
                  src={submission.thumbnail}
                  alt={submission.title}
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>
              <div>
                <h3 className="font-medium text-lg mb-2">{submission.title}</h3>
                <a
                  href={submission.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-400 hover:underline flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  Open Video
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border/50">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Views</p>
                  <p className="text-lg font-bold">{(submission.views || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Likes</p>
                  <p className="text-lg font-bold">{(submission.likes || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Reward</p>
                  <p className="text-lg font-bold">{formatCurrency(submission.reward)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Channel Info */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-base font-display">Channel Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <p className="text-xs text-muted-foreground">Channel Name</p>
                <p className="text-sm font-medium">{submission.channelName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Channel ID</p>
                <p className="text-sm font-medium">{submission.channelId || 'N/A'}</p>
              </div>
            </CardContent>
          </Card>

          {/* View History */}
          {submission.viewHistory && submission.viewHistory.length > 0 && (
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="text-base font-display">View History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {submission.viewHistory.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                      <span className="font-medium">{(entry.views || 0).toLocaleString()} views</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Status & Actions */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-base font-display">Status & Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-2">Status</p>
                <Badge className={config.color}>
                  {config.label}
                </Badge>
              </div>

              {submission.flagged && (
                <div className="p-3 rounded bg-red-500/10 border border-red-500/20">
                  <p className="text-xs font-medium text-red-400 mb-1">Flagged</p>
                  <p className="text-xs text-muted-foreground">{submission.flagReason}</p>
                </div>
              )}

              {submission.status === 'pending' && (
                <div className="space-y-3 pt-4 border-t border-border/50">
                  <Button className="w-full" onClick={handleApprove}>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve
                  </Button>

                  <div className="space-y-2">
                    <Label>Alasan Rejection</Label>
                    <Textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Masukkan alasan rejection..."
                      rows={3}
                    />
                    <Button variant="destructive" className="w-full" onClick={handleReject}>
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label>Alasan Flag</Label>
                    <Textarea
                      value={flagReason}
                      onChange={(e) => setFlagReason(e.target.value)}
                      placeholder="Masukkan alasan flag (fraud, suspicious, dll)..."
                      rows={3}
                    />
                    <Button variant="outline" className="w-full" onClick={handleFlag}>
                      <Flag className="w-4 h-4 mr-2" />
                      Flag
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Clipper Info */}
          {submission.clipper && (
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="text-base font-display">Clipper Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Name</p>
                  <p className="text-sm font-medium">{submission.clipper.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Email</p>
                  <p className="text-sm font-medium">{submission.clipper.email}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Status</p>
                  <Badge variant={submission.clipper.status === 'active' ? 'default' : 'destructive'}>
                    {submission.clipper.status}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/50">
                  <div>
                    <p className="text-xs text-muted-foreground">Total Submissions</p>
                    <p className="text-sm font-medium">{submission.clipper.totalSubmissions}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Approved</p>
                    <p className="text-sm font-medium">{submission.clipper.approvedSubmissions}</p>
                  </div>
                </div>
                <Link to={`/admin/users?userId=${submission.clipper.id}`}>
                  <Button variant="outline" size="sm" className="w-full">
                    View Clipper Profile
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Submission Info */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-base font-display">Submission Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Submitted At</p>
                <p className="font-medium">{new Date(submission.submittedAt).toLocaleString()}</p>
              </div>
              {submission.reviewedAt && (
                <div>
                  <p className="text-xs text-muted-foreground">Reviewed At</p>
                  <p className="font-medium">{new Date(submission.reviewedAt).toLocaleString()}</p>
                </div>
              )}
              {submission.rejectionReason && (
                <div>
                  <p className="text-xs text-muted-foreground">Rejection Reason</p>
                  <p className="font-medium text-red-400">{submission.rejectionReason}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SubmissionDetail;

