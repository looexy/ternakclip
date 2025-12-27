import { useState, useEffect } from "react";
import { formatCurrency } from "@/lib/utils";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Megaphone,
  FileCheck,
  DollarSign,
  AlertTriangle,
  TrendingUp,
  Clock,
  ArrowRight
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

interface AdminStats {
  totalUsers: number;
  activeCampaigns: number;
  totalCampaigns: number;
  pendingSubmissions: number;
  submissionsToday: number;
  flaggedSubmissions: number;
  payoutToday: number;
  payoutWeek: number;
  totalPendingPayout: number;
  totalBalance: number;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await api.get('/admin/stats');
      setStats(data);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load stats',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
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

  const statCards = [
    {
      title: "Campaign Aktif",
      value: stats?.activeCampaigns || 0,
      icon: <Megaphone className="w-4 h-4" />,
      color: "text-blue-400",
      link: "/admin/campaigns"
    },
    {
      title: "Submission Hari Ini",
      value: stats?.submissionsToday || 0,
      icon: <FileCheck className="w-4 h-4" />,
      color: "text-emerald-400",
      link: "/admin/submissions"
    },
    {
      title: "Pending Approval",
      value: stats?.pendingSubmissions || 0,
      icon: <Clock className="w-4 h-4" />,
      color: "text-yellow-400",
      link: "/admin/submissions?status=pending"
    },
    {
      title: "Flagged",
      value: stats?.flaggedSubmissions || 0,
      icon: <AlertTriangle className="w-4 h-4" />,
      color: "text-red-400",
      link: "/admin/submissions?flagged=true"
    },
    {
      title: "Payout Hari Ini",
      value: formatCurrency(stats?.payoutToday),
      icon: <DollarSign className="w-4 h-4" />,
      color: "text-emerald-400",
      link: "/admin/transactions"
    },
    {
      title: "Payout Minggu Ini",
      value: formatCurrency(stats?.payoutWeek),
      icon: <TrendingUp className="w-4 h-4" />,
      color: "text-blue-400",
      link: "/admin/transactions"
    },
    {
      title: "Pending Payout",
      value: formatCurrency(stats?.totalPendingPayout),
      icon: <Clock className="w-4 h-4" />,
      color: "text-yellow-400",
      link: "/admin/transactions?status=pending"
    },
    {
      title: "Total Balance Platform",
      value: formatCurrency(stats?.totalBalance),
      icon: <DollarSign className="w-4 h-4" />,
      color: "text-foreground",
      link: "/admin/transactions"
    }
  ];

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold mb-1.5">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview sistem & operasional</p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {statCards.map((stat, index) => (
          <Link key={index} to={stat.link}>
            <Card
              variant="glass"
              className="hover:border-border transition-colors cursor-pointer animate-slide-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-8 h-8 rounded-lg bg-secondary flex items-center justify-center ${stat.color}`}>
                    {stat.icon}
                  </div>
                </div>
                <p className="text-xl font-display font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.title}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <Link to="/admin/campaigns/create">
          <Card variant="glass" className="hover:border-border transition-colors cursor-pointer">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">Buat Campaign</h3>
                  <p className="text-xs text-muted-foreground">Buat campaign baru</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/submissions">
          <Card variant="glass" className="hover:border-border transition-colors cursor-pointer">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">Submission Queue</h3>
                  <p className="text-xs text-muted-foreground">Review & approve submissions</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/users">
          <Card variant="glass" className="hover:border-border transition-colors cursor-pointer">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">User Management</h3>
                  <p className="text-xs text-muted-foreground">Kelola clipper & admin</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/campaigns">
          <Card variant="glass" className="hover:border-border transition-colors cursor-pointer">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">Campaign Management</h3>
                  <p className="text-xs text-muted-foreground">Kelola semua campaign</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/transactions">
          <Card variant="glass" className="hover:border-border transition-colors cursor-pointer">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">Transaction Management</h3>
                  <p className="text-xs text-muted-foreground">Kelola payout & transaksi</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/withdraws">
          <Card variant="glass" className="hover:border-border transition-colors cursor-pointer">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">Withdrawal Management</h3>
                  <p className="text-xs text-muted-foreground">Review & approve withdrawal requests</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/audit-logs">
          <Card variant="glass" className="hover:border-border transition-colors cursor-pointer">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">Audit Log</h3>
                  <p className="text-xs text-muted-foreground">Lihat history semua action</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Warnings Section */}
      {(stats?.flaggedSubmissions || 0) > 0 && (
        <Card variant="glass" className="border-yellow-500/30 bg-yellow-500/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-400" />
              <div className="flex-1">
                <h3 className="font-medium text-sm">Perhatian!</h3>
                <p className="text-xs text-muted-foreground">
                  Ada {stats.flaggedSubmissions} submission yang di-flag. Perlu review segera.
                </p>
              </div>
              <Link to="/admin/submissions?flagged=true">
                <Button size="sm" variant="outline">
                  Review
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;

