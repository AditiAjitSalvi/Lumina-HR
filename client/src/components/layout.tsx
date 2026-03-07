import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Briefcase, 
  LogOut, 
  Sparkles,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/jobs", label: "Jobs & ATS", icon: Briefcase },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden glass-panel z-50 sticky top-0 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-primary font-display font-bold text-xl">
          <Sparkles className="h-6 w-6" />
          <span>Lumina HR</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-600 hover:text-primary">
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <AnimatePresence>
        {(mobileMenuOpen || window.innerWidth >= 768) && (
          <motion.aside
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className={`
              fixed md:sticky top-0 left-0 z-40 h-screen w-72 p-6
              glass-panel border-r border-white/50
              flex flex-col
              ${mobileMenuOpen ? 'block' : 'hidden md:flex'}
            `}
          >
            <div className="flex items-center gap-3 text-primary font-display font-bold text-2xl mb-12 px-2">
              <div className="p-2 bg-gradient-to-br from-primary to-accent rounded-xl shadow-lg shadow-primary/20">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-800 dark:to-indigo-200">
                Lumina HR
              </span>
            </div>

            <nav className="flex-1 space-y-2">
              {navItems.map((item) => {
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                return (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-primary/10 text-primary shadow-sm' 
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'}
                    `}
                  >
                    <item.icon className={`h-5 w-5 ${isActive ? 'text-primary' : 'opacity-70'}`} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto pt-6 border-t border-slate-200/50 dark:border-slate-700/50">
              <div className="flex items-center gap-3 px-4 py-3 mb-4">
                <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-primary to-accent text-white flex items-center justify-center font-bold font-display shadow-md">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{user?.name}</span>
                  <span className="text-xs text-slate-500 truncate max-w-[140px]">{user?.email}</span>
                </div>
              </div>
              
              <button
                onClick={() => logout.mutate()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:text-destructive hover:bg-destructive/10 transition-all duration-200"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 md:p-8 lg:p-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-7xl mx-auto h-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
