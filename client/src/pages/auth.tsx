import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, UserCircle, Lock, Mail } from "lucide-react";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { login, register, user } = useAuth();
  const [isLogin, setIsLogin] = useState(true);

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  if (user) {
    setLocation("/");
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      login.mutate({ email, password });
    } else {
      register.mutate({ email, password, name });
    }
  };

  const isPending = login.isPending || register.isPending;
  const error = login.error || register.error;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Abstract Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-400/20 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass-panel w-full max-w-5xl rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl relative z-10"
      >
        {/* Left Side - Brand/Marketing */}
        <div className="md:w-1/2 p-10 md:p-16 flex flex-col justify-between bg-gradient-to-br from-primary/90 to-indigo-900 text-white relative overflow-hidden">
          {/* Subtle overlay pattern */}
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 font-display font-bold text-2xl mb-12">
              <Sparkles className="h-8 w-8 text-cyan-300" />
              <span>Lumina HR</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold leading-tight mb-6">
              Hire the best,<br/><span className="text-cyan-300">faster than ever.</span>
            </h1>
            <p className="text-indigo-100 text-lg leading-relaxed max-w-md">
              AI-powered applicant tracking that reads resumes like a human, extracts key skills, and scores candidates instantly.
            </p>
          </div>
          
          <div className="relative z-10 mt-12 pt-8 border-t border-white/20">
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className={`h-10 w-10 rounded-full border-2 border-indigo-900 bg-indigo-${i*2}00 flex items-center justify-center text-xs font-bold`}>
                    <UserCircle className="h-full w-full opacity-50" />
                  </div>
                ))}
              </div>
              <p className="text-sm font-medium text-indigo-100">
                Trusted by 500+ HR professionals
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="md:w-1/2 p-10 md:p-16 bg-white/80 dark:bg-slate-900/80">
          <div className="max-w-md mx-auto">
            <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-2">
              {isLogin ? "Welcome back" : "Create an account"}
            </h2>
            <p className="text-slate-500 mb-8">
              {isLogin ? "Enter your credentials to access your dashboard." : "Get started with the smartest ATS today."}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                  <div className="relative">
                    <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="glass-input w-full pl-11 pr-4 py-3 rounded-xl border"
                      placeholder="Jane Doe"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="glass-input w-full pl-11 pr-4 py-3 rounded-xl border"
                    placeholder="you@company.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="glass-input w-full pl-11 pr-4 py-3 rounded-xl border"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
                  {error.message}
                </div>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 text-white rounded-xl font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isPending ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
                {!isPending && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-500">
              {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="font-semibold text-primary hover:underline"
              >
                {isLogin ? "Sign up" : "Log in"}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
