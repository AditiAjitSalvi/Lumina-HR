import { type Resume } from "@shared/routes";
import { X, CheckCircle, FileText, Sparkles, User, Tag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ResumeViewerProps {
  resume: Resume | null;
  onClose: () => void;
  jobKeywords: string[];
}

export function ResumeViewer({ resume, onClose, jobKeywords }: ResumeViewerProps) {
  if (!resume) return null;

  // Highlight keywords in text
  const highlightText = (text: string) => {
    if (!jobKeywords.length) return text;
    
    // Sort keywords by length descending so longer phrases match first
    const sortedKeywords = [...jobKeywords].sort((a, b) => b.length - a.length);
    const escapedKeywords = sortedKeywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escapedKeywords.join('|')})`, 'gi');
    
    const parts = text.split(regex);
    
    return parts.map((part, i) => {
      const isMatch = sortedKeywords.some(k => k.toLowerCase() === part.toLowerCase());
      return isMatch ? (
        <mark key={i} className="bg-primary/20 text-primary font-medium px-1 rounded mx-px">
          {part}
        </mark>
      ) : (
        <span key={i}>{part}</span>
      );
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-500 bg-emerald-50 border-emerald-200";
    if (score >= 60) return "text-amber-500 bg-amber-50 border-amber-200";
    return "text-rose-500 bg-rose-50 border-rose-200";
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/20 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
          onClick={onClose}
        />
        <motion.div
          initial={{ x: "100%", opacity: 0.5 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0.5 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="relative w-full max-w-2xl h-full bg-white dark:bg-slate-900 shadow-2xl border-l border-white/20 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-md">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-100 to-cyan-100 dark:from-indigo-900 dark:to-cyan-900 flex items-center justify-center text-primary shadow-inner">
                <User className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                  {resume.candidateName}
                </h2>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <FileText className="h-4 w-4" />
                  {resume.filename}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="h-5 w-5 text-slate-500" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {/* AI Analysis Section */}
            <div className="glass-card rounded-2xl p-6 border-l-4 border-l-primary">
              <div className="flex items-center gap-2 mb-4 text-primary font-semibold">
                <Sparkles className="h-5 w-5" />
                <h3>AI Match Analysis</h3>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-1">Match Score</p>
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border ${getScoreColor(resume.score)}`}>
                    <span className="text-3xl font-display font-bold">{resume.score}%</span>
                    <span className="text-sm font-medium uppercase tracking-wide">Match</span>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-2">Matched Keywords</p>
                  <div className="flex flex-wrap gap-2">
                    {resume.matchedKeywords.length > 0 ? (
                      resume.matchedKeywords.map((kw, i) => (
                        <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                          <CheckCircle className="h-3 w-3" />
                          {kw}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-slate-400">No exact keyword matches</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                <p className="text-sm font-medium text-slate-500 mb-3">Extracted Skills</p>
                <div className="flex flex-wrap gap-2">
                  {resume.extractedSkills.map((skill, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      <Tag className="h-3 w-3 opacity-50" />
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Document Content */}
            <div>
              <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-slate-400" />
                Original Document
              </h3>
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300 shadow-inner font-sans max-w-none">
                {highlightText(resume.textContent)}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
