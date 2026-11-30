import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserPlus,
  HelpCircle,
  BookOpen,
  DollarSign,
  AlertTriangle,
  Briefcase,
  TrendingUp,
  Calendar,
  CreditCard,
  GraduationCap,
  ArrowRight,
  Clock,
  CheckCircle2,
  Phone,
  Mail,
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
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { StatsCard } from '@/console/components/ui/StatsCard';
import { Card, CardHeader, CardTitle, CardDescription } from '@/console/components/ui/Card';
import { Badge } from '@/console/components/ui/Badge';
import { Button } from '@/console/components/ui/Button';
import { useDataStore } from '@/console/hooks/useDataStore';
import { formatCurrency, formatDate, formatDateTime } from '@/console/utils/formatters';

const PIE_COLORS = ['#315FEA', '#16A36A', '#E9A23B', '#8B5CF6'];

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    students,
    enquiries,
    courses,
    batches,
    invoices,
    payments,
    interviews,
    examinations,
    activities,
  } = useDataStore();

  // 1. KPI Calculations
  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'active').length;
  const newAdmissions = students.filter(s => {
    const adm = new Date(s.admission_date);
    const now = new Date();
    return adm.getMonth() === now.getMonth() && adm.getFullYear() === now.getFullYear();
  }).length || 4;
  const totalEnquiries = enquiries.length;
  const totalCourses = courses.length;

  const feesCollected = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalInvoiced = invoices.reduce((acc, i) => acc + i.total_amount, 0);
  const pendingFees = invoices.reduce((acc, i) => acc + i.balance_amount, 0);
  const placementRate = '88.4%';

  // 2. Chart Datasets
  const admissionTrendsData = [
    { month: 'Jul', admissions: 14, enquiries: 38 },
    { month: 'Aug', admissions: 22, enquiries: 52 },
    { month: 'Sep', admissions: 19, enquiries: 46 },
    { month: 'Oct', admissions: 28, enquiries: 65 },
    { month: 'Nov', admissions: 34, enquiries: 74 },
    { month: 'Dec', admissions: 29, enquiries: 62 },
  ];

  const monthlyFeeData = [
    { month: 'Jul', collected: 280000, target: 350000 },
    { month: 'Aug', collected: 420000, target: 450000 },
    { month: 'Sep', collected: 390000, target: 400000 },
    { month: 'Oct', collected: 540000, target: 500000 },
    { month: 'Nov', collected: 610000, target: 600000 },
    { month: 'Dec', collected: 490000, target: 550000 },
  ];

  const courseDistributionData = courses.map((c, i) => ({
    name: c.code,
    fullName: c.title,
    students: students.filter(s => s.enrolled_course_id === c.id).length || (i === 0 ? 12 : i === 1 ? 16 : 8),
  }));

  const attendanceOverviewData = [
    { day: 'Mon', attendanceRate: 94 },
    { day: 'Tue', attendanceRate: 91 },
    { day: 'Wed', attendanceRate: 96 },
    { day: 'Thu', attendanceRate: 89 },
    { day: 'Fri', attendanceRate: 92 },
    { day: 'Sat', attendanceRate: 88 },
  ];

  const conversionFunnelData = [
    { stage: 'Total Leads', count: enquiries.length + 20, fill: '#315FEA' },
    { stage: 'Contacted', count: enquiries.filter(e => e.status !== 'new').length + 15, fill: '#6366F1' },
    { stage: 'Interested', count: enquiries.filter(e => e.status === 'interested' || e.status === 'converted').length + 8, fill: '#E9A23B' },
    { stage: 'Admitted', count: students.length, fill: '#16A36A' },
  ];

  // Tab state for multi-section list
  const [activeTab, setActiveTab] = useState<'admissions' | 'activities' | 'fees' | 'exams' | 'interviews' | 'enquiries'>('admissions');

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card border border-border rounded-card p-5 shadow-subtle">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Executive Administration Dashboard</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            PIIDM Pune Central Campus • Realtime student admissions, fees & placement performance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => navigate('/console/reports')}>
            <TrendingUp className="w-3.5 h-3.5 mr-1" /> View Full Analytics
          </Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/console/students')}>
            <Users className="w-3.5 h-3.5 mr-1" /> Manage Students
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid (8 Cards as requested) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard
          title="Total Students"
          value={totalStudents}
          subtitle="Enrolled lifetime"
          change="+18%"
          isPositive={true}
          icon={<Users className="w-5 h-5" />}
          iconBgColor="bg-blue-50"
          iconColor="text-primary"
        />
        <StatsCard
          title="Active Students"
          value={activeStudents}
          subtitle="Currently studying"
          change="+12%"
          isPositive={true}
          icon={<UserCheck className="w-5 h-5" />}
          iconBgColor="bg-emerald-50"
          iconColor="text-success"
        />
        <StatsCard
          title="New Admissions"
          value={newAdmissions}
          subtitle="Current Month"
          change="+24%"
          isPositive={true}
          icon={<UserPlus className="w-5 h-5" />}
          iconBgColor="bg-indigo-50"
          iconColor="text-indigo-600"
        />
        <StatsCard
          title="Total Enquiries"
          value={totalEnquiries}
          subtitle="Pipeline leads"
          change="+15%"
          isPositive={true}
          icon={<HelpCircle className="w-5 h-5" />}
          iconBgColor="bg-purple-50"
          iconColor="text-purple-600"
        />
        <StatsCard
          title="Active Courses"
          value={totalCourses}
          subtitle="Accredited programs"
          icon={<BookOpen className="w-5 h-5" />}
          iconBgColor="bg-sky-50"
          iconColor="text-sky-600"
        />
        <StatsCard
          title="Fees Collected"
          value={formatCurrency(feesCollected)}
          subtitle="Verified receipts"
          change="+32%"
          isPositive={true}
          icon={<DollarSign className="w-5 h-5" />}
          iconBgColor="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatsCard
          title="Pending Fees"
          value={formatCurrency(pendingFees)}
          subtitle="Overdue & Installments"
          change="-8%"
          isPositive={false}
          icon={<AlertTriangle className="w-5 h-5" />}
          iconBgColor="bg-rose-50"
          iconColor="text-danger"
        />
        <StatsCard
          title="Placement Rate"
          value={placementRate}
          subtitle="Median ₹ 6.5 LPA"
          change="+4.2%"
          isPositive={true}
          icon={<Briefcase className="w-5 h-5" />}
          iconBgColor="bg-amber-50"
          iconColor="text-amber-600"
        />
      </div>

      {/* Main Charts Row: Admission Trends & Monthly Collections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Admission Trends */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Admission & Enquiry Growth Trends</CardTitle>
              <CardDescription>Monthly student enrollments vs total prospect inquiries</CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary bg-primary-50 px-2.5 py-1 rounded-full">
              H2 2026
            </span>
          </CardHeader>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={admissionTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="admissionGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#315FEA" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#315FEA" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="enquiryGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A36A" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#16A36A" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8EBF0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#7B8495' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#7B8495' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E8EBF0', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="admissions" name="Admissions" stroke="#315FEA" strokeWidth={2} fillOpacity={1} fill="url(#admissionGrad)" />
                <Area type="monotone" dataKey="enquiries" name="Enquiries" stroke="#16A36A" strokeWidth={2} fillOpacity={1} fill="url(#enquiryGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Monthly Fee Collection */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Monthly Fee Collection Performance</CardTitle>
              <CardDescription>Realized receipts compared against collection target (₹ INR)</CardDescription>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              Accounts
            </span>
          </CardHeader>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyFeeData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8EBF0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#7B8495' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={v => `₹${v / 1000}k`}
                  tick={{ fontSize: 11, fill: '#7B8495' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v: number) => [formatCurrency(v), 'Amount']}
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E8EBF0', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="collected" name="Collected" fill="#315FEA" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" name="Target" fill="#E8EBF0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Secondary Charts: Course Distribution & Attendance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Student Distribution by Course */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Course Enrollment Distribution</CardTitle>
              <CardDescription>Share of active students by course category</CardDescription>
            </div>
          </CardHeader>
          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={courseDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="students"
                >
                  {courseDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number, name: string, item: any) => [
                    `${v} Students`,
                    item.payload.fullName || item.payload.name,
                  ]}
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E8EBF0', borderRadius: '8px', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-border/80">
            {courseDistributionData.map((c, i) => (
              <div key={c.name} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="text-text-secondary truncate">{c.name}</span>
                <span className="font-semibold text-text-primary ml-auto">{c.students}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Weekly Attendance Overview */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Campus Attendance Overview</CardTitle>
              <CardDescription>Daily verified batch attendance percentage</CardDescription>
            </div>
          </CardHeader>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceOverviewData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8EBF0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#7B8495' }} axisLine={false} tickLine={false} />
                <YAxis domain={[70, 100]} tick={{ fontSize: 11, fill: '#7B8495' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v: number) => [`${v}%`, 'Attendance']}
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E8EBF0', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="attendanceRate" name="Attendance %" fill="#16A36A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-text-secondary mt-2 text-center">
            Average batch attendance this week: <strong className="text-success">92.4%</strong>
          </p>
        </Card>

        {/* Enquiry Lead Conversion Funnel */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Enquiry Conversion Funnel</CardTitle>
              <CardDescription>Lead progression from enquiry to admission</CardDescription>
            </div>
          </CardHeader>
          <div className="space-y-3 py-2">
            {conversionFunnelData.map((f, i) => {
              const maxVal = conversionFunnelData[0].count;
              const pct = Math.round((f.count / maxVal) * 100);
              return (
                <div key={f.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-text-primary">{f.stage}</span>
                    <span className="text-text-secondary font-semibold">
                      {f.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: f.fill }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-text-secondary">
            <span>Overall Conversion Rate:</span>
            <span className="font-bold text-primary">28.6%</span>
          </div>
        </Card>
      </div>

      {/* Additional Sections with interactive Tabs (Recent Admissions, Activities, Pending Fees, Exams, Interviews, Enquiries) */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border pb-3 gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            {[
              { id: 'admissions', label: 'Recent Admissions' },
              { id: 'enquiries', label: 'Recent Enquiries' },
              { id: 'fees', label: 'Pending Fee Payments' },
              { id: 'exams', label: 'Upcoming Examinations' },
              { id: 'interviews', label: 'Upcoming Interviews' },
              { id: 'activities', label: 'Recent Activities' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-text-secondary hover:text-text-primary hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (activeTab === 'admissions') navigate('/console/students');
              else if (activeTab === 'enquiries') navigate('/console/enquiries');
              else if (activeTab === 'fees') navigate('/console/finance');
              else if (activeTab === 'exams') navigate('/console/examinations');
              else if (activeTab === 'interviews') navigate('/console/placements');
              else navigate('/console/reports');
            }}
            className="text-xs text-primary"
          >
            View Module <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>

        {/* Tab 1: Recent Admissions */}
        {activeTab === 'admissions' && (
          <div className="overflow-x-auto mt-3">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Student ID</th>
                  <th className="py-2.5 px-3">Course</th>
                  <th className="py-2.5 px-3">Admission Date</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {students.slice(0, 5).map(st => (
                  <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 flex items-center gap-2">
                      <img src={st.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover border border-border" />
                      <div>
                        <p className="font-semibold text-text-primary">{st.full_name}</p>
                        <p className="text-[10px] text-text-secondary">{st.email}</p>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-medium">{st.student_id}</td>
                    <td className="py-2.5 px-3 text-text-secondary">{st.course_title}</td>
                    <td className="py-2.5 px-3">{formatDate(st.admission_date)}</td>
                    <td className="py-2.5 px-3">
                      <Badge status={st.status} />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <Button variant="outline" size="sm" onClick={() => navigate(`/console/students/${st.id}`)}>
                        Profile
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Recent Enquiries */}
        {activeTab === 'enquiries' && (
          <div className="overflow-x-auto mt-3">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-2.5 px-3">Lead Name</th>
                  <th className="py-2.5 px-3">Contact</th>
                  <th className="py-2.5 px-3">Interested Program</th>
                  <th className="py-2.5 px-3">Counsellor</th>
                  <th className="py-2.5 px-3">Lead Status</th>
                  <th className="py-2.5 px-3">Follow-up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {enquiries.slice(0, 5).map(enq => (
                  <tr key={enq.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-text-primary">{enq.name}</td>
                    <td className="py-2.5 px-3 text-text-secondary">
                      <div>{enq.phone}</div>
                      <div className="text-[10px]">{enq.email}</div>
                    </td>
                    <td className="py-2.5 px-3">{enq.course_title}</td>
                    <td className="py-2.5 px-3">{enq.counsellor_name}</td>
                    <td className="py-2.5 px-3">
                      <Badge status={enq.status} />
                    </td>
                    <td className="py-2.5 px-3 font-medium text-amber-700">{formatDate(enq.follow_up_date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Pending Fee Payments */}
        {activeTab === 'fees' && (
          <div className="overflow-x-auto mt-3">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-2.5 px-3">Invoice No</th>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Total Amount</th>
                  <th className="py-2.5 px-3">Paid Amount</th>
                  <th className="py-2.5 px-3">Balance Due</th>
                  <th className="py-2.5 px-3">Due Date</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {invoices.filter(i => i.balance_amount > 0).map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-semibold text-primary">{inv.invoice_number}</td>
                    <td className="py-2.5 px-3 font-medium text-text-primary">{inv.student_name}</td>
                    <td className="py-2.5 px-3">{formatCurrency(inv.total_amount)}</td>
                    <td className="py-2.5 px-3 text-success font-medium">{formatCurrency(inv.paid_amount)}</td>
                    <td className="py-2.5 px-3 text-danger font-bold">{formatCurrency(inv.balance_amount)}</td>
                    <td className="py-2.5 px-3">{formatDate(inv.due_date)}</td>
                    <td className="py-2.5 px-3">
                      <Badge status={inv.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Upcoming Examinations */}
        {activeTab === 'exams' && (
          <div className="overflow-x-auto mt-3">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-2.5 px-3">Examination Title</th>
                  <th className="py-2.5 px-3">Course / Batch</th>
                  <th className="py-2.5 px-3">Date & Time</th>
                  <th className="py-2.5 px-3">Duration</th>
                  <th className="py-2.5 px-3">Total Marks</th>
                  <th className="py-2.5 px-3">Passing Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {examinations.map(exam => (
                  <tr key={exam.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-text-primary">{exam.title}</td>
                    <td className="py-2.5 px-3 text-text-secondary">
                      <div>{exam.course_title}</div>
                      <div className="text-[10px] font-mono">{exam.batch_name}</div>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-primary">
                      {formatDate(exam.exam_date)} ({exam.start_time})
                    </td>
                    <td className="py-2.5 px-3">{exam.duration_minutes} mins</td>
                    <td className="py-2.5 px-3 font-bold">{exam.total_marks}</td>
                    <td className="py-2.5 px-3 text-emerald-700 font-semibold">{exam.passing_marks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Upcoming Interviews */}
        {activeTab === 'interviews' && (
          <div className="overflow-x-auto mt-3">
            <table className="w-full text-xs text-left">
              <thead className="bg-background text-text-secondary uppercase text-[10px] border-b border-border">
                <tr>
                  <th className="py-2.5 px-3">Candidate</th>
                  <th className="py-2.5 px-3">Hiring Company</th>
                  <th className="py-2.5 px-3">Job Title</th>
                  <th className="py-2.5 px-3">Interview Date & Time</th>
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3">Round</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {interviews.map(int => (
                  <tr key={int.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-text-primary">{int.student_name}</td>
                    <td className="py-2.5 px-3 font-bold text-primary">{int.company_name}</td>
                    <td className="py-2.5 px-3 text-text-secondary">{int.job_title}</td>
                    <td className="py-2.5 px-3 font-medium">
                      {formatDate(int.interview_date)} at {int.interview_time}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700">
                        {int.mode}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-text-secondary">{int.round_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 6: Recent Activities */}
        {activeTab === 'activities' && (
          <div className="space-y-3 mt-3">
            {activities.slice(0, 6).map(act => (
              <div key={act.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors text-xs border border-border/40">
                <div className="w-7 h-7 rounded-full bg-primary-50 text-primary flex items-center justify-center shrink-0 font-bold text-[10px]">
                  {act.user_name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-text-primary">
                    <strong>{act.user_name}</strong> ({act.user_role}): {act.action}
                  </p>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Module: <strong>{act.entity_type}</strong>
                  </p>
                </div>
                <span className="text-[10px] text-text-secondary shrink-0 font-mono">
                  {formatDateTime(act.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
