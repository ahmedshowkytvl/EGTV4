import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Users, UserPlus, Shield, Clock, Mail, Phone, MapPin,
  Search, Filter, Download, Eye, Edit, Ban, CheckCircle,
  Star, Calendar, CreditCard, Activity, AlertTriangle,
  Settings, Lock, Unlock, MoreHorizontal, FileText, Trash2
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";

interface User {
  id: number;
  username: string;
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: string;
  status: string;
  avatarUrl: string;
  nationality: string;
  dateOfBirth: string;
  lastLoginAt: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  updatedAt: string;
  totalBookings: number;
  totalSpent: number;
  preferredLanguage: string;
  emailNotifications: boolean;
  smsNotifications: boolean;
  marketingEmails: boolean;
}

const roleColors: Record<string, string> = {
  'admin': 'bg-red-100 text-red-800',
  'manager': 'bg-purple-100 text-purple-800',
  'agent': 'bg-blue-100 text-blue-800',
  'user': 'bg-green-100 text-green-800',
  'vip': 'bg-yellow-100 text-yellow-800'
};

const statusColors: Record<string, string> = {
  'active': 'bg-green-100 text-green-800',
  'inactive': 'bg-gray-100 text-gray-800',
  'suspended': 'bg-red-100 text-red-800',
  'pending': 'bg-yellow-100 text-yellow-800'
};

// Form schemas for CRUD operations
const createUserSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  phoneNumber: z.string().optional(),
  role: z.enum(["admin", "manager", "agent", "user", "vip"]),
  status: z.enum(["active", "inactive", "suspended", "pending"]),
  nationality: z.string().optional(),
  dateOfBirth: z.string().optional(),
  preferredLanguage: z.string().default("en"),
  emailNotifications: z.boolean().default(true),
  smsNotifications: z.boolean().default(false),
  marketingEmails: z.boolean().default(false),
});

const updateUserSchema = createUserSchema.partial().omit({ password: true });

type CreateUserFormValues = z.infer<typeof createUserSchema>;
type UpdateUserFormValues = z.infer<typeof updateUserSchema>;

export default function AdvancedUserManagement() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserDialog, setShowUserDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPermissionsDialog, setShowPermissionsDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form hooks for CRUD operations
  const createForm = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      phoneNumber: "",
      role: "user",
      status: "active",
      nationality: "",
      dateOfBirth: "",
      preferredLanguage: "en",
      emailNotifications: true,
      smsNotifications: false,
      marketingEmails: false,
    },
  });

  const updateForm = useForm<UpdateUserFormValues>({
    resolver: zodResolver(updateUserSchema),
  });

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ['/api/admin/users', { search: searchTerm, role: roleFilter, status: statusFilter }],
  });

  const { data: userStats = { 
    totalUsers: 0, 
    activeUsers: 0, 
    adminUsers: 0, 
    vipUsers: 0 
  } } = useQuery<{
    totalUsers: number;
    activeUsers: number;
    adminUsers: number;
    vipUsers: number;
  }>({
    queryKey: ['/api/admin/users/stats'],
  });

  const { data: roles } = useQuery({
    queryKey: ['/api/admin/roles'],
  });

  const updateUserMutation = useMutation({
    mutationFn: async (userData: UpdateUserFormValues & { id: number }) => {
      return apiRequest(`/api/admin/users/${userData.id}`, {
        method: 'PUT',
        body: JSON.stringify(userData)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users/stats'] });
      toast({ 
        title: t('admin.user_updated_success', 'User Updated Successfully'),
        description: t('admin.user_updated_message', 'The user has been updated successfully.')
      });
      setShowEditDialog(false);
      setEditingUser(null);
    },
    onError: (error: any) => {
      toast({
        title: t('admin.user_update_failed', 'Failed to Update User'),
        description: error?.message || t('admin.user_update_error', 'An error occurred while updating the user.'),
        variant: "destructive"
      });
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: number) => {
      return apiRequest(`/api/admin/users/${userId}`, {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users/stats'] });
      toast({ 
        title: t('admin.user_deleted_success', 'User Deleted Successfully'),
        description: t('admin.user_deleted_message', 'The user has been deleted successfully.')
      });
      setShowDeleteDialog(false);
      setDeletingUser(null);
    },
    onError: (error: any) => {
      toast({
        title: t('admin.user_deletion_failed', 'Failed to Delete User'),
        description: error?.message || t('admin.user_deletion_error', 'An error occurred while deleting the user.'),
        variant: "destructive"
      });
    }
  });

  const createUserMutation = useMutation({
    mutationFn: async (userData: CreateUserFormValues) => {
      return apiRequest('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(userData)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users/stats'] });
      toast({ 
        title: t('admin.user_created_success', 'User Created Successfully'),
        description: t('admin.user_created_message', 'The user has been created successfully.')
      });
      setShowCreateDialog(false);
      createForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: t('admin.user_creation_failed', 'Failed to Create User'),
        description: error?.message || t('admin.user_creation_error', 'An error occurred while creating the user.'),
        variant: "destructive"
      });
    }
  });

  const suspendUserMutation = useMutation({
    mutationFn: async ({ userId, reason }: { userId: number; reason: string }) => {
      return apiRequest(`/api/admin/users/${userId}/suspend`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: "تم تعليق المستخدم بنجاح" });
    }
  });

  const filteredUsers = users?.filter(user => {
    const matchesSearch = user.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getUserInitials = (user: User) => {
    return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || user.username[0].toUpperCase();
  };

  // Form submission handlers
  const onCreateUser = (data: CreateUserFormValues) => {
    createUserMutation.mutate(data);
  };

  const onUpdateUser = (data: UpdateUserFormValues) => {
    if (editingUser) {
      updateUserMutation.mutate({ ...data, id: editingUser.id });
    }
  };

  const onDeleteUser = () => {
    if (deletingUser) {
      deleteUserMutation.mutate(deletingUser.id);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    updateForm.reset({
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      role: user.role,
      status: user.status,
      nationality: user.nationality,
      dateOfBirth: user.dateOfBirth,
      preferredLanguage: user.preferredLanguage,
      emailNotifications: user.emailNotifications,
      smsNotifications: user.smsNotifications,
      marketingEmails: user.marketingEmails,
    });
    setShowEditDialog(true);
  };

  const handleDeleteUser = (user: User) => {
    setDeletingUser(user);
    setShowDeleteDialog(true);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t("admin.advanced_user_management", "Advanced User Management")}</h1>
          <p className="text-gray-600 mt-1">{t("admin.comprehensive_user_management_desc", "Comprehensive management of users, roles and permissions")}</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowCreateDialog(true)}>
            <UserPlus className="w-4 h-4 mr-2" />
            {t("admin.add_new_user", "Add New User")}
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("admin.total_users", "Total Users")}</p>
                <p className="text-2xl font-bold">{userStats?.totalUsers || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("admin.active_users", "Active Users")}</p>
                <p className="text-2xl font-bold">{userStats?.activeUsers || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("admin.admin_users", "Admin Users")}</p>
                <p className="text-2xl font-bold">{userStats?.adminUsers || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("admin.vip_users", "VIP Users")}</p>
                <p className="text-2xl font-bold">{userStats?.vipUsers || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder={t("admin.search_users_placeholder", "Search by name, email, or username...")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder={t("admin.filter_by_role", "Filter by Role")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("admin.all_roles", "All Roles")}</SelectItem>
                <SelectItem value="admin">{t("admin.admin", "Admin")}</SelectItem>
                <SelectItem value="manager">{t("admin.manager", "Manager")}</SelectItem>
                <SelectItem value="agent">{t("admin.agent", "Agent")}</SelectItem>
                <SelectItem value="user">{t("admin.user", "User")}</SelectItem>
                <SelectItem value="vip">{t("admin.vip", "VIP")}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder={t("admin.filter_by_status", "Filter by Status")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("admin.all_statuses", "All Statuses")}</SelectItem>
                <SelectItem value="active">{t("status.active", "Active")}</SelectItem>
                <SelectItem value="inactive">{t("status.inactive", "Inactive")}</SelectItem>
                <SelectItem value="suspended">{t("status.suspended", "Suspended")}</SelectItem>
                <SelectItem value="pending">{t("status.pending", "Pending")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle>{t("admin.users_list", "Users List")} ({filteredUsers?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredUsers?.map((user) => (
              <div key={user.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={user.avatarUrl} />
                      <AvatarFallback>{getUserInitials(user)}</AvatarFallback>
                    </Avatar>
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-lg">{user.displayName || `${user.firstName} ${user.lastName}`}</h3>
                        <Badge className={roleColors[user.role]}>
                          {user.role}
                        </Badge>
                        <Badge className={statusColors[user.status]}>
                          {user.status}
                        </Badge>
                        {user.emailVerified && <CheckCircle className="w-4 h-4 text-green-500" />}
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          <span>{user.email}</span>
                        </div>
                        {user.phoneNumber && (
                          <div className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            <span>{user.phoneNumber}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{t("admin.joined_on", "Joined on")} {new Date(user.createdAt).toLocaleDateString()}</span>
                        </div>
                        {user.lastLoginAt && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{t("admin.last_login", "Last login")} {new Date(user.lastLoginAt).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm">
                        <div className="flex items-center gap-1">
                          <CreditCard className="w-4 h-4 text-gray-500" />
                          <span>{user.totalBookings} {t("admin.bookings", "bookings")}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Activity className="w-4 h-4 text-gray-500" />
                          <span>{user.totalSpent?.toLocaleString('en-US')} EGP {t("admin.total_spent", "total spent")}</span>
                        </div>
                        {user.nationality && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-gray-500" />
                            <span>{user.nationality}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedUser(user);
                        setShowUserDialog(true);
                      }}
                      title={t('admin.view_user', 'View User')}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEditUser(user)}
                      title={t('admin.edit_user', 'Edit User')}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedUser(user);
                        setShowPermissionsDialog(true);
                      }}
                      title={t('admin.user_permissions', 'User Permissions')}
                    >
                      <Settings className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteUser(user)}
                      title={t('admin.delete_user', 'Delete User')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    {user.status === 'active' ? (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => suspendUserMutation.mutate({ userId: user.id, reason: 'Manual suspension' })}
                        title={t('admin.suspend_user', 'Suspend User')}
                      >
                        <Ban className="w-4 h-4" />
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => updateUserMutation.mutate({ id: user.id, status: 'active' })}
                        title={t('admin.activate_user', 'Activate User')}
                      >
                        <Unlock className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* User Details Dialog */}
      <Dialog open={showUserDialog} onOpenChange={setShowUserDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل المستخدم - {selectedUser?.displayName}</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="profile">الملف الشخصي</TabsTrigger>
                <TabsTrigger value="activity">النشاط</TabsTrigger>
                <TabsTrigger value="bookings">الحجوزات</TabsTrigger>
                <TabsTrigger value="settings">الإعدادات</TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="space-y-4">
                <div className="flex items-center gap-4 mb-6">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={selectedUser.avatarUrl} />
                    <AvatarFallback className="text-xl">{getUserInitials(selectedUser)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-2xl font-bold">{selectedUser.displayName}</h2>
                    <p className="text-gray-600">{selectedUser.email}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge className={roleColors[selectedUser.role]}>{selectedUser.role}</Badge>
                      <Badge className={statusColors[selectedUser.status]}>{selectedUser.status}</Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>الاسم الأول</Label>
                    <Input value={selectedUser.firstName || ''} readOnly />
                  </div>
                  <div>
                    <Label>الاسم الأخير</Label>
                    <Input value={selectedUser.lastName || ''} readOnly />
                  </div>
                  <div>
                    <Label>اسم المستخدم</Label>
                    <Input value={selectedUser.username} readOnly />
                  </div>
                  <div>
                    <Label>رقم الهاتف</Label>
                    <Input value={selectedUser.phoneNumber || ''} readOnly />
                  </div>
                  <div>
                    <Label>الجنسية</Label>
                    <Input value={selectedUser.nationality || ''} readOnly />
                  </div>
                  <div>
                    <Label>تاريخ الميلاد</Label>
                    <Input value={selectedUser.dateOfBirth ? new Date(selectedUser.dateOfBirth).toLocaleDateString('ar-EG') : ''} readOnly />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{selectedUser.totalBookings}</div>
                    <p className="text-sm text-gray-600">t("admin.total_bookings", "Total Bookings")</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{selectedUser.totalSpent?.toLocaleString('en-US')} EGP</div>
                    <p className="text-sm text-gray-600">إجمالي الإنفاق</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {selectedUser.lastLoginAt ? new Date(selectedUser.lastLoginAt).toLocaleDateString('ar-EG') : 'لم يسجل دخول'}
                    </div>
                    <p className="text-sm text-gray-600">آخر دخول</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="activity" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>سجل النشاط الأخير</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-start gap-4 p-4 border-l-4 border-blue-500 bg-blue-50 rounded">
                        <Activity className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                          <p className="font-medium">تسجيل دخول جديد</p>
                          <p className="text-sm text-gray-600">منذ ساعتين</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-4 border-l-4 border-green-500 bg-green-50 rounded">
                        <Calendar className="w-5 h-5 text-green-600 mt-0.5" />
                        <div>
                          <p className="font-medium">حجز جديد - رحلة دبي</p>
                          <p className="text-sm text-gray-600">منذ يوم واحد</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="bookings" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>تاريخ الحجوزات</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-500">لا توجد حجوزات لt("admin.view", "View")ها</p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="settings" className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>إشعارات البريد الإلكتروني</Label>
                      <p className="text-sm text-gray-600">تلقي إشعارات عبر البريد الإلكتروني</p>
                    </div>
                    <Switch checked={selectedUser.emailNotifications} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>إشعارات الرسائل النصية</Label>
                      <p className="text-sm text-gray-600">تلقي إشعارات عبر الرسائل النصية</p>
                    </div>
                    <Switch checked={selectedUser.smsNotifications} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>رسائل تسويقية</Label>
                      <p className="text-sm text-gray-600">تلقي عروض وأخبار تسويقية</p>
                    </div>
                    <Switch checked={selectedUser.marketingEmails} />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Create User Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("admin.add_new_user", "Add New User")}</DialogTitle>
          </DialogHeader>
          <Form {...createForm}>
            <form onSubmit={createForm.handleSubmit(onCreateUser)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={createForm.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.first_name", "First Name")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("admin.enter_first_name", "Enter first name")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.last_name", "Last Name")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("admin.enter_last_name", "Enter last name")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.username", "Username")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("admin.enter_username", "Enter username")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.email", "Email")}</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder={t("admin.enter_email", "Enter email")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.password", "Password")}</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder={t("admin.enter_password", "Enter password")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.phone_number", "Phone Number")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("admin.enter_phone", "Enter phone number")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.role", "Role")}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("admin.select_role", "Select role")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="user">{t("admin.user", "User")}</SelectItem>
                          <SelectItem value="agent">{t("admin.agent", "Agent")}</SelectItem>
                          <SelectItem value="manager">{t("admin.manager", "Manager")}</SelectItem>
                          <SelectItem value="admin">{t("admin.admin", "Admin")}</SelectItem>
                          <SelectItem value="vip">{t("admin.vip", "VIP")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.status", "Status")}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="active">{t("admin.active", "Active")}</SelectItem>
                          <SelectItem value="inactive">{t("admin.inactive", "Inactive")}</SelectItem>
                          <SelectItem value="pending">{t("admin.pending", "Pending")}</SelectItem>
                          <SelectItem value="suspended">{t("admin.suspended", "Suspended")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                  {t("admin.cancel", "Cancel")}
                </Button>
                <Button type="submit" disabled={createUserMutation.isPending}>
                  {createUserMutation.isPending ? t("admin.creating", "Creating...") : t("admin.create_user", "Create User")}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("admin.edit_user", "Edit User")} - {editingUser?.displayName || editingUser?.username}</DialogTitle>
          </DialogHeader>
          <Form {...updateForm}>
            <form onSubmit={updateForm.handleSubmit(onUpdateUser)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={updateForm.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.first_name", "First Name")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("admin.enter_first_name", "Enter first name")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={updateForm.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.last_name", "Last Name")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("admin.enter_last_name", "Enter last name")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={updateForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.username", "Username")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("admin.enter_username", "Enter username")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={updateForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.email", "Email")}</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder={t("admin.enter_email", "Enter email")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={updateForm.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.phone_number", "Phone Number")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("admin.enter_phone", "Enter phone number")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={updateForm.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.role", "Role")}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t("admin.select_role", "Select role")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="user">{t("admin.user", "User")}</SelectItem>
                          <SelectItem value="agent">{t("admin.agent", "Agent")}</SelectItem>
                          <SelectItem value="manager">{t("admin.manager", "Manager")}</SelectItem>
                          <SelectItem value="admin">{t("admin.admin", "Admin")}</SelectItem>
                          <SelectItem value="vip">{t("admin.vip", "VIP")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={updateForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("admin.status", "Status")}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="active">{t("admin.active", "Active")}</SelectItem>
                          <SelectItem value="inactive">{t("admin.inactive", "Inactive")}</SelectItem>
                          <SelectItem value="pending">{t("admin.pending", "Pending")}</SelectItem>
                          <SelectItem value="suspended">{t("admin.suspended", "Suspended")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>
                  {t("admin.cancel", "Cancel")}
                </Button>
                <Button type="submit" disabled={updateUserMutation.isPending}>
                  {updateUserMutation.isPending ? t("admin.updating", "Updating...") : t("admin.update_user", "Update User")}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete User Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("admin.delete_user", "Delete User")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-600">
              {t("admin.delete_user_confirmation", "Are you sure you want to delete")} <strong>{deletingUser?.displayName || deletingUser?.username}</strong>?
            </p>
            <p className="text-sm text-red-600">
              {t("admin.delete_user_warning", "This action cannot be undone. All user data will be permanently deleted.")}
            </p>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setShowDeleteDialog(false)}>
                {t("admin.cancel", "Cancel")}
              </Button>
              <Button 
                type="button" 
                variant="destructive" 
                onClick={onDeleteUser}
                disabled={deleteUserMutation.isPending}
              >
                {deleteUserMutation.isPending ? t("admin.deleting", "Deleting...") : t("admin.delete", "Delete")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}