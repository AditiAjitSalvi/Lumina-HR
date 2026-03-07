import { useAuth } from "@/hooks/use-auth";
import { useAnalytics } from "@/hooks/use-analytics";
import { Layout } from "@/components/layout";
import { Briefcase, FileText, CheckCircle, TrendingUp, AlertCircle } from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: analytics, isLoading, error } = useAnalytics();

  if (isLoading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }

  if (error || !analytics) {
    return (
      <Layout>
        <div className="glass-card p-8 rounded-2xl flex flex-col items-center justify-center text-center">
          <AlertCircle className="h-12 w-12 text-destructive mb-4" />
          <h2 className="text-xl font-bold text-slate-900">Failed to load analytics</h2>
          <p className="text-slate-500">Please try again later.</p>
        </div>
      </Layout>
    );
  }

  const statCards = [
    { title: "Total Jobs", value: analytics.totalJobs, icon: Briefcase, color: "text-blue-600", bg: "bg-blue-100/50" },
    { title: "Resumes Processed", value: analytics.totalResumes, icon: FileText, color: "text-indigo-600", bg: "bg-indigo-100/50" },
    { title: "Shortlisted", value: analytics.shortlistedCount, icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-100/50" },
  ];

  const pieData = [
    { name: "Shortlisted", value: analytics.shortlistedCount },
    { name: "Others", value: Math.max(0, analytics.totalResumes - analytics.shortlistedCount) },
  ];
  const COLORS = ['#10b981', '#cbd5e1'];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white">
          Welcome back, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-slate-500 mt-2">Here is what's happening with your recruitment pipeline.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card rounded-2xl p-6 flex items-center gap-4"
          >
            <div className={`h-14 w-14 rounded-xl flex items-center justify-center ${stat.bg}`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.title}</p>
              <h3 className="text-3xl font-display font-bold text-slate-900 dark:text-white">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Skills Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-2xl p-6 lg:col-span-2 flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Most Sought Skills
            </h3>
          </div>
          
          <div className="flex-1 min-h-[300px]">
            {analytics.topSkills.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.topSkills} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <RechartsTooltip 
                    cursor={{fill: '#f1f5f9'}}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)'}}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                Not enough data yet
              </div>
            )}
          </div>
        </motion.div>

        {/* Conversion Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="glass-card rounded-2xl p-6 flex flex-col"
        >
          <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white mb-6">
            Shortlist Rate
          </h3>
          
          <div className="flex-1 min-h-[300px] flex items-center justify-center relative">
            {analytics.totalResumes > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)'}}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-display font-bold text-slate-900">
                    {Math.round((analytics.shortlistedCount / analytics.totalResumes) * 100)}%
                  </span>
                  <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Pass Rate</span>
                </div>
              </>
            ) : (
              <div className="text-slate-400">No resumes processed</div>
            )}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
