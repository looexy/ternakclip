import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { formatCurrency } from "@/lib/utils";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  CheckCircle,
  XCircle,
  Flag,
  Eye,
  Search,
  Clock,
  AlertTriangle,
  ArrowLeft
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface Submission {
  id: string;
  userId: string;
  campaignId: string;
  videoUrl: string;
  title: string;
  thumbnail: string;
  views: number;
  likes: number;
  channelName: string;
  channelId: string;
  status: 'pending' | 'approved' | 'rejected';
  flagged: boolean;
  flagReason: string | null;
  reward: number;
  submittedAt: string;
  clipperName?: string;
  clipperEmail?: string;
}

const SubmissionQueue = () => {
  const [searchParams] = useSearchParams();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState(searchParams.get('status') || 'all');
  const [showFlagged, setShowFlagged] = useState(searchParams.get('flagged') === 'true');
  const { toast } = useToast();

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    try {
      setLoading(true);
      const data = await api.get('/submissions');
      setSubmissions(data.submissions || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load submissions',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (submissionId: string) => {
    try {
      await api.patch(`/submissions/${submissionId}/approve`, { status: 'approved' });
      toast({
        title: 'Approved',
        description: 'Submission telah di-approve',
      });
      loadSubmissions();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to approve',
        variant: 'destructive',
      });
    }
  };

  const handleReject = async (submissionId: string, reason: string) => {
    if (!reason.trim()) {
      toast({
        title: 'Error',
        description: 'Alasan rejection harus diisi',
        variant: 'destructive',
      });
      return;
    }

    try {
      await api.patch(`/submissions/${submissionId}/approve`, { status: 'rejected', reason });
      toast({
        title: 'Rejected',
        description: 'Submission telah di-reject',
      });
      loadSubmissions();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to reject',
        variant: 'destructive',
      });
    }
  };

  const handleFlag = async (submissionId: string, reason: string) => {
    try {
      await api.patch(`/submissions/${submissionId}/flag`, { flagged: true, reason });
      toast({
        title: 'Flagged',
        description: 'Submission telah di-flag',
      });
      loadSubmissions();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to flag',
        variant: 'destructive',
      });
    }
  };

  const filteredSubmissions = submissions.filter(s => {
    const matchesSearch = s.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.clipperName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.channelName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || s.status === filterStatus;
    const matchesFlagged = !showFlagged || s.flagged === true;
    return matchesSearch && matchesStatus && matchesFlagged;
  });

  const pendingCount = submissions.filter(s => s.status === 'pending').length;
  const flaggedCount = submissions.filter(s => s.flagged).length;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <Link to="/admin">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
        <h1 className="text-2xl font-display font-bold mb-1.5">Submission Queue</h1>
        <p className="text-sm text-muted-foreground">Review & approve/reject submissions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <Card variant="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-display font-bold">{pendingCount}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
        <Card variant="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-display font-bold">{flaggedCount}</p>
                <p className="text-xs text-muted-foreground">Flagged</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
        <Card variant="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-display font-bold">{filteredSubmissions.length}</p>
                <p className="text-xs text-muted-foreground">Filtered</p>
              </div>
              <Eye className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card variant="glass" className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, clipper, or channel..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterStatus === 'all' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus('all')}
              >
                All
              </Button>
              <Button
                variant={filterStatus === 'pending' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus('pending')}
              >
                Pending
              </Button>
              <Button
                variant={filterStatus === 'approved' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus('approved')}
              >
                Approved
              </Button>
              <Button
                variant={filterStatus === 'rejected' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus('rejected')}
              >
                Rejected
              </Button>
              <Button
                variant={showFlagged ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setShowFlagged(!showFlagged)}
              >
                <Flag className="w-3 h-3 mr-1" />
                Flagged
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submissions List */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <Card variant="glass">
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground">No submissions found</p>
            </CardContent>
          </Card>
        ) : (
          filteredSubmissions.map((submission) => (
            <SubmissionCard
              key={submission.id}
              submission={submission}
              onApprove={() => handleApprove(submission.id)}
              onReject={(reason) => handleReject(submission.id, reason)}
              onFlag={(reason) => handleFlag(submission.id, reason)}
            />
          ))
        )}
      </div>
    </DashboardLayout>
  );
};

// Submission Card Component
const SubmissionCard = ({
  submission,
  onApprove,
  onReject,
  onFlag
}: {
  submission: Submission;
  onApprove: () => void;
  onReject: (reason: string) => void;
  onFlag: (reason: string) => void;
}) => {
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showFlagDialog, setShowFlagDialog] = useState(false);
  const [reason, setReason] = useState("");

  const statusConfig = {
    pending: { color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", label: "Pending" },
    approved: { color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30", label: "Approved" },
    rejected: { color: "bg-red-500/20 text-red-400 border-red-500/30", label: "Rejected" }
  };

  const config = statusConfig[submission.status as keyof typeof statusConfig] || {
    color: "bg-gray-500/20 text-gray-400 border-gray-500/30",
    label: submission.status || "Unknown"
  };

  return (
    <Card variant="glass" className={submission.flagged ? "border-red-500/50" : ""}>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <img
            src={submission.thumbnail}
            alt={submission.title}
            className="w-32 h-20 rounded-md object-cover"
          />
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium text-sm">{submission.title}</h4>
                  {submission.flagged && (
                    <Badge variant="destructive" className="text-[9px]">
                      <Flag className="w-2 h-2 mr-1" />
                      Flagged
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {submission.clipperName || 'Unknown'} • {submission.channelName || 'No channel'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(submission.submittedAt).toLocaleString()}
                </p>
              </div>
              <Badge className={`${config.color} border`}>
                {config.label}
              </Badge>
            </div>

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>👁️ {(submission.views || 0).toLocaleString()} views</span>
              <span>👍 {(submission.likes || 0).toLocaleString()} likes</span>
              <span>💰 {formatCurrency(submission.reward)}</span>
            </div>

            <div className="flex gap-2 pt-2">
              <Link to={`/admin/submissions/${submission.id}`}>
                <Button size="sm" variant="outline">
                  <Eye className="w-3 h-3 mr-1" />
                  Detail
                </Button>
              </Link>

              {submission.status === 'pending' && (
                <>
                  <Button size="sm" onClick={onApprove} className="flex-1">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setShowRejectDialog(true)}
                  >
                    <XCircle className="w-3 h-3 mr-1" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowFlagDialog(true)}
                  >
                    <Flag className="w-3 h-3 mr-1" />
                    Flag
                  </Button>
                </>
              )}
            </div>

            {submission.flagReason && (
              <div className="p-2 rounded bg-red-500/10 border border-red-500/20">
                <p className="text-xs text-red-400">
                  <strong>Flag Reason:</strong> {submission.flagReason}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Reject Dialog */}
        {showRejectDialog && (
          <div className="mt-3 p-3 rounded bg-secondary/50 border">
            <p className="text-xs font-medium mb-2">Alasan Rejection:</p>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Masukkan alasan rejection..."
              className="mb-2"
            />
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setShowRejectDialog(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="destructive" onClick={() => {
                onReject(reason);
                setShowRejectDialog(false);
                setReason("");
              }}>
                Reject
              </Button>
            </div>
          </div>
        )}

        {/* Flag Dialog */}
        {showFlagDialog && (
          <div className="mt-3 p-3 rounded bg-secondary/50 border">
            <p className="text-xs font-medium mb-2">Alasan Flag:</p>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Masukkan alasan flag (fraud, suspicious, dll)..."
              className="mb-2"
            />
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setShowFlagDialog(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="destructive" onClick={() => {
                onFlag(reason);
                setShowFlagDialog(false);
                setReason("");
              }}>
                Flag
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SubmissionQueue;

