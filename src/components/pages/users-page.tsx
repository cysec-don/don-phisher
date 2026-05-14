'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  Users as UsersIcon,
  Search,
  Plus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  KeyRound,
  MoreHorizontal,
  Mail,
  Lock,
  Unlock,
  ChevronDown,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useAppStore } from '@/lib/store';
import {
  MOCK_USERS,
  USER_STATUS_COLORS,
  TRAINING_LEVEL_COLORS,
} from '@/lib/constants';
import {
  formatDate,
  formatPercentage,
  getRiskLevel,
  getInitials,
  snakeToTitle,
} from '@/lib/utils';
import type { User, UserStatus, TrainingLevel } from '@/lib/types';

export function UsersPage() {
  const { users, setUsers, createUserOpen, setCreateUserOpen } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    if (users.length === 0) {
      setUsers(MOCK_USERS);
    }
  }, [users.length, setUsers]);

  const departments = useMemo(
    () => [...new Set(users.map((u) => u.department).filter(Boolean))] as string[],
    [users]
  );

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        !searchQuery ||
        user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
      const matchesDept = departmentFilter === 'all' || user.department === departmentFilter;
      const matchesRisk =
        riskFilter === 'all' || getRiskLevel(user.riskScore) === riskFilter;
      return matchesSearch && matchesStatus && matchesDept && matchesRisk;
    });
  }, [users, searchQuery, statusFilter, departmentFilter, riskFilter]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === 'active').length;
    const atRisk = users.filter((u) => u.riskScore >= 60).length;
    const mfaEnabled = users.filter((u) => u.mfaEnabled).length;
    const mfaPct = total > 0 ? (mfaEnabled / total) * 100 : 0;
    return { total, active, atRisk, mfaPct };
  }, [users]);

  const getRiskBadge = (score: number) => {
    const level = getRiskLevel(score);
    const colorMap: Record<string, string> = {
      critical: 'bg-red-500/20 text-red-400',
      high: 'bg-orange-500/20 text-orange-400',
      medium: 'bg-yellow-500/20 text-yellow-400',
      low: 'bg-green-500/20 text-green-400',
    };
    return (
      <Badge className={`${colorMap[level]} border-0 text-[10px] font-bold`}>
        {score}
      </Badge>
    );
  };

  const handleUserClick = (user: User) => {
    setSelectedUser(user);
    setDetailOpen(true);
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">User Management</h2>
          <p className="text-sm text-muted-foreground">
            Monitor risk profiles, manage access, and track training progress
          </p>
        </div>
        <Dialog open={createUserOpen} onOpenChange={setCreateUserOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="size-4" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New User</DialogTitle>
              <DialogDescription>
                Add a new user to the security awareness platform.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="john@cysecdon.io" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((d) => (
                        <SelectItem key={d} value={d!}>
                          {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Job Title</Label>
                  <Input placeholder="Software Engineer" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Training Level</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="campaign_manager">Campaign Manager</SelectItem>
                      <SelectItem value="security_admin">Security Admin</SelectItem>
                      <SelectItem value="compliance_admin">Compliance Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="mfa">Require MFA Enrollment</Label>
                <input type="checkbox" id="mfa" className="rounded" defaultChecked />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateUserOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setCreateUserOpen(false)}>Create User</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="cyber-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-primary/15 flex items-center justify-center">
              <UsersIcon className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total Users</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cyber-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-green-500/15 flex items-center justify-center">
              <ShieldCheck className="size-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.active}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cyber-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-orange-500/15 flex items-center justify-center">
              <ShieldAlert className="size-5 text-orange-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.atRisk}</p>
              <p className="text-xs text-muted-foreground">At Risk</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cyber-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-emerald-500/15 flex items-center justify-center">
              <KeyRound className="size-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatPercentage(stats.mfaPct)}</p>
              <p className="text-xs text-muted-foreground">MFA Enabled</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            className="pl-9 bg-background"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="locked">Locked</SelectItem>
          </SelectContent>
        </Select>
        <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((d) => (
              <SelectItem key={d} value={d!}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={riskFilter} onValueChange={setRiskFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Risk Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Risk</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Users Table */}
      <Card className="cyber-card overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="w-[250px]">User</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-center">Risk Score</TableHead>
                  <TableHead className="text-center">Training</TableHead>
                  <TableHead className="text-center">MFA</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="w-[60px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow
                    key={user.id}
                    className="cursor-pointer hover:bg-muted/30 border-border/30"
                    onClick={() => handleUserClick(user)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{user.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{user.department || '—'}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {user.roles.slice(0, 2).map((role) => (
                          <Badge
                            key={role}
                            variant="outline"
                            className="text-[10px] px-1.5 py-0 h-4"
                          >
                            {snakeToTitle(role)}
                          </Badge>
                        ))}
                        {user.roles.length > 2 && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4">
                            +{user.roles.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">{getRiskBadge(user.riskScore)}</TableCell>
                    <TableCell className="text-center">
                      <Badge
                        className={`${
                          TRAINING_LEVEL_COLORS[user.trainingLevel]
                        } border-0 text-[10px] capitalize`}
                      >
                        {user.trainingLevel}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {user.mfaEnabled ? (
                        <KeyRound className="size-4 text-green-400 mx-auto" />
                      ) : (
                        <KeyRound className="size-4 text-muted-foreground/40 mx-auto" />
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        className={`${
                          USER_STATUS_COLORS[user.status]
                        } border-0 text-[10px] capitalize`}
                      >
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredUsers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No users found matching your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* User Detail Sheet */}
      <Sheet open={detailOpen} onOpenChange={setDetailOpen}>
        <SheetContent className="sm:max-w-[480px] overflow-y-auto">
          {selectedUser && (
            <>
              <SheetHeader className="pb-4">
                <SheetTitle className="flex items-center gap-3">
                  <Avatar className="size-12">
                    <AvatarFallback className="bg-primary/15 text-primary font-bold text-lg">
                      {getInitials(selectedUser.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-bold text-lg">{selectedUser.name}</p>
                    <p className="text-sm text-muted-foreground font-normal">
                      {selectedUser.email}
                    </p>
                  </div>
                </SheetTitle>
                <SheetDescription className="sr-only">
                  User details for {selectedUser.name}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-6">
                {/* Status & Risk */}
                <div className="flex gap-2 flex-wrap">
                  <Badge
                    className={`${USER_STATUS_COLORS[selectedUser.status]} border-0 capitalize`}
                  >
                    {selectedUser.status}
                  </Badge>
                  <Badge
                    className={`${
                      TRAINING_LEVEL_COLORS[selectedUser.trainingLevel]
                    } border-0 capitalize`}
                  >
                    {selectedUser.trainingLevel}
                  </Badge>
                  {selectedUser.mfaEnabled && (
                    <Badge className="bg-green-500/20 text-green-400 border-0">
                      <KeyRound className="size-3 mr-1" /> MFA
                    </Badge>
                  )}
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Department</p>
                    <p className="text-sm font-medium">{selectedUser.department || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Job Title</p>
                    <p className="text-sm font-medium">{selectedUser.jobTitle || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Last Login</p>
                    <p className="text-sm font-medium">
                      {selectedUser.lastLoginAt ? formatDate(selectedUser.lastLoginAt) : 'Never'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Created</p>
                    <p className="text-sm font-medium">{formatDate(selectedUser.createdAt)}</p>
                  </div>
                </div>

                <Separator />

                {/* Risk Score */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <Shield className="size-4 text-primary" /> Risk Score
                    </p>
                    <span className="text-2xl font-bold">{selectedUser.riskScore}</span>
                  </div>
                  <Progress value={selectedUser.riskScore} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    Risk Level:{' '}
                    <span className="capitalize font-medium">
                      {getRiskLevel(selectedUser.riskScore)}
                    </span>
                  </p>
                </div>

                <Separator />

                {/* Risk History Mock */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Risk History</p>
                  <div className="space-y-2">
                    {[
                      { date: 'Feb 14', score: selectedUser.riskScore, event: 'Current' },
                      { date: 'Feb 7', score: Math.max(0, selectedUser.riskScore - 5), event: 'Campaign completed' },
                      { date: 'Jan 31', score: Math.max(0, selectedUser.riskScore - 12), event: 'Training passed' },
                      { date: 'Jan 15', score: Math.min(100, selectedUser.riskScore + 8), event: 'Clicked phishing link' },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-xs py-1.5 border-b border-border/30 last:border-0"
                      >
                        <span className="text-muted-foreground">{item.date}</span>
                        <span className="flex-1 mx-3">{item.event}</span>
                        <Badge
                          className={`${
                            item.score >= 60
                              ? 'bg-red-500/20 text-red-400'
                              : item.score >= 30
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-green-500/20 text-green-400'
                          } border-0 text-[10px]`}
                        >
                          {item.score}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Training Progress Mock */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Training Progress</p>
                  <div className="space-y-3">
                    {[
                      { name: 'Phishing Recognition', progress: selectedUser.trainingLevel === 'advanced' ? 100 : selectedUser.trainingLevel === 'intermediate' ? 75 : 40 },
                      { name: 'Social Engineering Defense', progress: selectedUser.trainingLevel === 'advanced' ? 90 : selectedUser.trainingLevel === 'intermediate' ? 50 : 15 },
                      { name: 'Password Security', progress: selectedUser.trainingLevel === 'advanced' ? 100 : selectedUser.trainingLevel === 'intermediate' ? 85 : 60 },
                    ].map((course, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>{course.name}</span>
                          <span className="text-muted-foreground">{course.progress}%</span>
                        </div>
                        <Progress value={course.progress} className="h-1.5" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Roles */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Assigned Roles</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedUser.roles.map((role) => (
                      <Badge key={role} variant="outline" className="text-xs">
                        {snakeToTitle(role)}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
