import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Search,
  Users,
  Ban,
  CheckCircle,
  AlertTriangle,
  Eye,
  Edit
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'clipper';
  status: 'active' | 'suspended' | 'blacklisted';
  balance: number;
  pendingBalance: number;
  totalSubmissions: number;
  approvedSubmissions: number;
  approvalRate: number;
  createdAt: string;
}

const UserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [statusDialog, setStatusDialog] = useState<{ userId: string; newStatus: string } | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await api.get('/admin/users');
      setUsers(data.users || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load users',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async () => {
    if (!statusDialog) return;

    try {
      await api.patch(`/admin/users/${statusDialog.userId}/status`, {
        status: statusDialog.newStatus
      });
      toast({
        title: 'Success',
        description: `User status updated to ${statusDialog.newStatus}`,
      });
      setStatusDialog(null);
      loadUsers();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update status',
        variant: 'destructive',
      });
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    const matchesStatus = filterStatus === 'all' || u.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const clippers = users.filter(u => u.role === 'clipper');
  const activeClippers = clippers.filter(u => u.status === 'active');
  const suspendedClippers = clippers.filter(u => u.status === 'suspended');
  const blacklistedClippers = clippers.filter(u => u.status === 'blacklisted');

  return (
    <DashboardLayout>
      <div className="mb-6">
        <Link to="/admin">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
        <h1 className="text-2xl font-display font-bold mb-1.5">User Management</h1>
        <p className="text-sm text-muted-foreground">Kelola clipper & admin - blacklist, suspend, reset access</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6">
        <Card variant="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-display font-bold">{clippers.length}</p>
                <p className="text-xs text-muted-foreground">Total Clippers</p>
              </div>
              <Users className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card variant="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-display font-bold">{activeClippers.length}</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
              <CheckCircle className="w-8 h-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>
        <Card variant="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-display font-bold">{suspendedClippers.length}</p>
                <p className="text-xs text-muted-foreground">Suspended</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
        <Card variant="glass">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-display font-bold">{blacklistedClippers.length}</p>
                <p className="text-xs text-muted-foreground">Blacklisted</p>
              </div>
              <Ban className="w-8 h-8 text-red-400" />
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
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterRole} onValueChange={setFilterRole}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="clipper">Clipper</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="blacklisted">Blacklisted</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <Card variant="glass">
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground">No users found</p>
            </CardContent>
          </Card>
        ) : (
          filteredUsers.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              onStatusChange={(userId, newStatus) => setStatusDialog({ userId, newStatus })}
            />
          ))
        )}
      </div>

      <AlertDialog open={!!statusDialog} onOpenChange={() => setStatusDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Change User Status?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to change this user's status to {statusDialog?.newStatus}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleStatusChange}>Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
};

const UserCard = ({
  user,
  onStatusChange
}: {
  user: User;
  onStatusChange: (userId: string, newStatus: string) => void;
}) => {
  const statusConfig = {
    active: { color: "bg-emerald-500/20 text-emerald-400", label: "Active" },
    suspended: { color: "bg-yellow-500/20 text-yellow-400", label: "Suspended" },
    blacklisted: { color: "bg-red-500/20 text-red-400", label: "Blacklisted" }
  };

  const config = statusConfig[(user.status as keyof typeof statusConfig) || 'active'] || statusConfig.active;

  return (
    <Card variant="glass">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-medium text-base">{user.name}</h3>
              <Badge variant={user.role === 'admin' ? 'default' : 'outline'}>
                {user.role}
              </Badge>
              <Badge className={config.color}>{config.label}</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">{user.email}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div>
                <p className="text-muted-foreground">Balance</p>
                <p className="font-medium">${(user.balance || 0).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Pending</p>
                <p className="font-medium">${(user.pendingBalance || 0).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Submissions</p>
                <p className="font-medium">{user.totalSubmissions || 0}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Approval Rate</p>
                <p className="font-medium">{user.approvalRate || 0}%</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 pt-4 border-t border-border/50 mt-4">
          {user.status === 'active' ? (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onStatusChange(user.id, 'suspended')}
              >
                Suspend
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => onStatusChange(user.id, 'blacklisted')}
              >
                <Ban className="w-3 h-3 mr-1" />
                Blacklist
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onStatusChange(user.id, 'active')}
            >
              <CheckCircle className="w-3 h-3 mr-1" />
              Activate
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default UserManagement;

