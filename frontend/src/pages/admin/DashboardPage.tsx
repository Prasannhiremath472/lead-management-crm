import React, { useState, useEffect } from 'react';
import {
  getStudents,
  getEnquiries,
  getInvoices,
  getPayments,
  getCourses,
  getBatches,
  getActivityLogs,
  getExaminations,
  getJobs,
  subscribeToStore,
} from '../../services/store';
import { StatsCard } from '../../components/common/StatsCard';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Link } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  UserPlus,
  CreditCard,
  Briefcase,
  BookOpen,
  Calendar,
  AlertCircle,
  TrendingUp,
  ArrowUpRight,
  Clock,
  CheckCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const [, setTick] = useState(0);

  useEffect(() => {
    return subscribeToStore(() => setTick((t) => t + 1));
  }, []);

  const students = getStudents();
  const enquiries = getEnquiries();
  const invoices = getInvoices();
  const payments = getPayments();
  const courses = getCourses();
  const batches = getBatches();
  const logs = getActivityLogs();
  const examinations = getExaminations();

  // Metrics calculation
  const totalStudents = students.length;
  const activeStudents = students.filter((s) => s.status === 'active').length;
  const newAdmissionsThisMonth = students.filter((s) => s.admissionDate?.startsWith('2026-02')).length || 2;
  const totalEnquiries = enquiries.length;
  const totalFeesCollected = payments.reduce((acc, p) => acc + p.amount, 0);
  const pendingFees = invoices.reduce((acc, i) => acc + i.balanceAmount, 0);
  const activeCourses = courses.filter((c) => c.isActive).length;
  const placementRate = '94.2%';

  // Chart 1: Monthly Admissions & Enquiries Trend
  const monthlyTrendData = [
    { month: 'Sep', admissions: 12, enquiries: 34 },
    { month: 'Oct', admissions: 15, enquiries: 42 },
    { month: 'Nov', admissions: 18, enquiries: 48 },
    { month: 'Dec', admissions: 14, enquiries: 38 },
    { month: 'Jan', admissions: 24, enquiries: 65 },
    { month: 'Feb', admissions: 28, enquiries: 74 },
  ];

  // Chart 2: Fee Collections (Monthly)
  const feeCollectionData = [
    { month: 'Oct', collected: 280000, target: 300000 },
    { month: 'Nov', collected: 340000, target: 350000 },
    { month: 'Dec', collected: 290000, target: 320000 },
    { month: 'Jan', collected: 480000, target: 450000 },
    { month: 'Feb', collected: 520000, target: 500000 },
  ];

  // Chart 3: Distribution by Course
  const courseDistData = [
    { name: 'Full Stack Web & AI', value: 42, color: '#315FEA' },
    { name: 'Digital Marketing', value: 35, color: '#16A36A' },
    { name: 'UI/UX Design', value: 28, color: '#E9A23B' },
    { name: 'Data Science', value: 18, color: '#8B5CF6' },
  ];

  // Chart 4: Lead Conversion Funnel
  const funnelData = [
    { stage: 'Total Leads', count: 120, fill: '#315FEA' },
    { stage: 'Contacted', count: 98, fill: '#60A5FA' },
    { stage: 'Attended Demo', count: 64, fill: '#93C5FD' },
    { stage: 'Under Review', count: 42, fill: '#F59E0B' },
    { stage: 'Admitted', count: 28, fill: '#16A36A' },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold tracking-tight text-text-primary">Executive Admin Dashboard</h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Live Demo Environment
            </span>
          </div>
          <p className="text-xs text-text-secondary mt-0.5">
            Key academic metrics, revenue performance, admissions pipeline, and student operations.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link to="/admin/enquiries">
            <Button size="sm" variant="outline" className="text-xs">
              <UserPlus className="h-3.5 w-3.5 mr-1 text-primary" />
              New Lead
            </Button>
          </Link>
          <Link to="/admin/admissions">
            <Button size="sm" className="text-xs">
              <GraduationCap className="h-3.5 w-3.5 mr-1" />
              New Admission
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard
          title="Total Students"
          value={totalStudents}
          subtitle={`${activeStudents} active`}
          change="+14%"
          trend="up"
          icon={<Users className="h-5 w-5" />}
        />
        <StatsCard
          title="Total Enquiries"
          value={totalEnquiries}
          subtitle="6 active follow-ups"
          change="+22%"
          trend="up"
          icon={<UserPlus className="h-5 w-5" />}
          iconBgColor="bg-amber-50 text-amber-600"
        />
        <StatsCard
          title="Fees Collected"
          value={formatCurrency(totalFeesCollected)}
          subtitle="YTD collection"
          change="+18%"
          trend="up"
          icon={<CreditCard className="h-5 w-5" />}
          iconBgColor="bg-emerald-50 text-emerald-600"
        />
        <StatsCard
          title="Pending Fees"
          value={formatCurrency(pendingFees)}
          subtitle="4 invoices due"
          change="-5%"
          trend="down"
          icon={<AlertCircle className="h-5 w-5" />}
          iconBgColor="bg-rose-50 text-rose-600"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard
          title="Active Courses"
          value={activeCourses}
          subtitle="4 technology programs"
          icon={<BookOpen className="h-5 w-5" />}
          iconBgColor="bg-blue-50 text-blue-600"
        />
        <StatsCard
          title="Ongoing Batches"
          value={batches.length}
          subtitle="Morning, Eve & Weekend"
          icon={<Calendar className="h-5 w-5" />}
          iconBgColor="bg-purple-50 text-purple-600"
        />
        <StatsCard
          title="Placement Rate"
          value={placementRate}
          subtitle="Top Tier MNC & Startups"
          change="+3.4%"
          trend="up"
          icon={<Briefcase className="h-5 w-5" />}
          iconBgColor="bg-emerald-50 text-emerald-600"
        />
        <StatsCard
          title="New Admissions"
          value={newAdmissionsThisMonth}
          subtitle="This Month"
          change="+12%"
          trend="up"
          icon={<GraduationCap className="h-5 w-5" />}
          iconBgColor="bg-indigo-50 text-indigo-600"
        />
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-sm font-semibold">Student Admissions & Lead Trajectory</CardTitle>
              <p className="text-xs text-text-secondary mt-0.5">Monthly conversion comparison over 6 months</p>
            </div>
            <div className="flex items-center space-x-3 text-xs text-text-secondary">
              <div className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                <span>Enquiries</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span>Admissions</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorEnquiries" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#315FEA" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#315FEA" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorAdmissions" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16A36A" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#16A36A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8EBF0" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#7B8495' }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#7B8495' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '8px',
                      border: '1px solid #E8EBF0',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="enquiries" stroke="#315FEA" strokeWidth={2} fillOpacity={1} fill="url(#colorEnquiries)" />
                  <Area type="monotone" dataKey="admissions" stroke="#16A36A" strokeWidth={2} fillOpacity={1} fill="url(#colorAdmissions)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Course Distribution Donut */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Course Enrollment Share</CardTitle>
            <p className="text-xs text-text-secondary mt-0.5">Active students by domain specialization</p>
          </CardHeader>
          <CardContent>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={courseDistData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {courseDistData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '8px',
                      border: '1px solid #E8EBF0',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 pt-2 text-xs">
              {courseDistData.map((c) => (
                <div key={c.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="text-text-primary text-[11px] truncate max-w-[150px]">{c.name}</span>
                  </div>
                  <span className="font-semibold text-text-primary text-[11px]">{c.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row: Funnel and Monthly Fee Collection */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Enquiry Conversion Pipeline</CardTitle>
            <p className="text-xs text-text-secondary mt-0.5">Lead progression through counselling funnel stages</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 pt-1">
              {funnelData.map((item, idx) => {
                const percent = Math.round((item.count / funnelData[0].count) * 100);
                return (
                  <div key={item.stage} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-text-primary">{item.stage}</span>
                      <span className="text-text-secondary font-semibold">
                        {item.count} leads ({percent}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%`, backgroundColor: item.fill }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Monthly Tuition Fee Collections</CardTitle>
            <p className="text-xs text-text-secondary mt-0.5">Collected revenue vs monthly financial target</p>
          </CardHeader>
          <CardContent>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={feeCollectionData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8EBF0" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#7B8495' }} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#7B8495' }}
                    tickFormatter={(val) => `₹${val / 1000}k`}
                  />
                  <Tooltip
                    formatter={(value: any) => [formatCurrency(Number(value)), 'Amount']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '8px',
                      border: '1px solid #E8EBF0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="collected" fill="#315FEA" radius={[4, 4, 0, 0]} name="Collected" />
                  <Bar dataKey="target" fill="#E2EAFE" radius={[4, 4, 0, 0]} name="Target" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Operational Feed Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Admissions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold">Recent Student Admissions</CardTitle>
            <Link to="/admin/students" className="text-xs font-medium text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border/60">
              {students.slice(0, 4).map((s) => (
                <div key={s.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2.5">
                    <div className="h-8 w-8 rounded-full bg-slate-100 overflow-hidden shrink-0 border border-border">
                      <img
                        src={s.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                        alt={s.fullName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <Link to={`/admin/students/${s.id}`} className="font-semibold text-text-primary hover:text-primary">
                        {s.fullName}
                      </Link>
                      <p className="text-[11px] text-text-secondary">{s.studentId} • {formatDate(s.admissionDate)}</p>
                    </div>
                  </div>
                  <StatusBadge status={s.admissionStatus} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pending Fee Invoices */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold">Pending Fee Installments</CardTitle>
            <Link to="/admin/fees" className="text-xs font-medium text-primary hover:underline">
              Manage
            </Link>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border/60">
              {invoices
                .filter((i) => i.balanceAmount > 0)
                .slice(0, 4)
                .map((inv) => {
                  const student = students.find((s) => s.id === inv.studentId);
                  return (
                    <div key={inv.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-text-primary">{student?.fullName || 'Student'}</p>
                        <p className="text-[11px] text-text-secondary">{inv.invoiceNumber} • Due: {formatDate(inv.dueDate)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-danger">{formatCurrency(inv.balanceAmount)}</p>
                        <StatusBadge status={inv.status} />
                      </div>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>

        {/* Live Activity Stream */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold">Recent Activity Audit</CardTitle>
            <Link to="/admin/activity-logs" className="text-xs font-medium text-primary hover:underline">
              Audit log
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {logs.slice(0, 4).map((log) => (
                <div key={log.id} className="flex items-start space-x-2.5 text-xs">
                  <div className="mt-0.5 h-2 w-2 rounded-full bg-primary shrink-0" />
                  <div>
                    <p className="font-semibold text-text-primary leading-tight">{log.action}</p>
                    <p className="text-[11px] text-text-secondary mt-0.5">
                      by <span className="font-medium text-text-primary">{log.userName}</span>
                    </p>
                    <span className="text-[10px] text-slate-400 block mt-0.5">{formatDate(log.createdAt, 'dd MMM, hh:mm a')}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
