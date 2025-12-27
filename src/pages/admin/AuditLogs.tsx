import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  ArrowLeft,
  Search,
  FileText,
  Clock,
  User
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface AuditLog {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  details: any;
  timestamp: string;
}

const AuditLogs = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const data = await api.get('/admin/audit-logs?limit=200');
      setLogs(data.logs || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load audit logs',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    const searchLower = searchQuery.toLowerCase();
    return log.action?.toLowerCase().includes(searchLower) ||
           log.adminName?.toLowerCase().includes(searchLower) ||
           JSON.stringify(log.details)?.toLowerCase().includes(searchLower);
  });

  const getActionColor = (action: string) => {
    if (action.includes('APPROVE')) return 'bg-emerald-500/20 text-emerald-400';
    if (action.includes('REJECT') || action.includes('DELETE')) return 'bg-red-500/20 text-red-400';
    if (action.includes('FLAG')) return 'bg-yellow-500/20 text-yellow-400';
    if (action.includes('CREATE')) return 'bg-blue-500/20 text-blue-400';
    return 'bg-gray-500/20 text-gray-400';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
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
        <h1 className="text-2xl font-display font-bold mb-1.5">Audit Log</h1>
        <p className="text-sm text-muted-foreground">History semua action admin - proteksi platform & admin</p>
      </div>

      {/* Search */}
      <Card variant="glass" className="mb-6">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by action, admin name, or details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <Card variant="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-display font-bold">{logs.length}</p>
                <p className="text-xs text-muted-foreground">Total Logs</p>
              </div>
              <FileText className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card variant="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-display font-bold">
                  {new Set(logs.map(l => l.adminId)).size}
                </p>
                <p className="text-xs text-muted-foreground">Unique Admins</p>
              </div>
              <User className="w-8 h-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>
        <Card variant="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-display font-bold">{filteredLogs.length}</p>
                <p className="text-xs text-muted-foreground">Filtered</p>
              </div>
              <Search className="w-8 h-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Logs List */}
      <div className="space-y-2">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <Card variant="glass">
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground">No audit logs found</p>
            </CardContent>
          </Card>
        ) : (
          filteredLogs.map((log) => (
            <Card key={log.id} variant="glass">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={getActionColor(log.action)}>
                        {log.action.replace(/_/g, ' ')}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        by {log.adminName}
                      </span>
                    </div>
                    {log.details && (
                      <div className="text-xs text-muted-foreground bg-secondary/50 p-2 rounded mt-2">
                        <pre className="whitespace-pre-wrap">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                  <div className="text-right ml-4">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {formatDate(log.timestamp)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </DashboardLayout>
  );
};

export default AuditLogs;

