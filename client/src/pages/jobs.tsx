import { useState } from "react";
import { Link } from "wouter";
import { useJobs, useCreateJob } from "@/hooks/use-jobs";
import { Layout } from "@/components/layout";
import { Plus, Briefcase, Users, Calendar, X, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function JobsPage() {
  const { data: jobs, isLoading } = useJobs();
  const createJob = useCreateJob();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [experience, setExperience] = useState("");
  const [skills, setSkills] = useState("");
  const [description, setDescription] = useState("");
  const [keywords, setKeywords] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createJob.mutate(
      {
        title,
        department,
        experience,
        skills,
        description,
        keywords: keywords.split(",").map((k) => k.trim()).filter(Boolean),
      },
      {
        onSuccess: () => {
          setIsDialogOpen(false);
          // reset form
          setTitle(""); setDepartment(""); setExperience(""); setSkills(""); setDescription(""); setKeywords("");
        },
      }
    );
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Active Jobs</h1>
          <p className="text-slate-500 mt-1">Manage open positions and track candidates.</p>
        </div>
        <button
          onClick={() => setIsDialogOpen(true)}
          className="px-5 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2"
        >
          <Plus className="h-5 w-5" />
          Create New Job
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {jobs?.map((job, i) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link href={`/jobs/${job.id}`}>
                <div className="glass-card h-full rounded-2xl p-6 flex flex-col cursor-pointer group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
                  
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                      <Briefcase className="h-6 w-6" />
                    </div>
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full">
                      {job.department}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-display font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors">
                    {job.title}
                  </h3>
                  
                  <div className="flex items-center gap-4 text-sm text-slate-500 mb-6">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {job.experience}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      View pipeline
                    </div>
                  </div>
                  
                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center text-sm font-semibold text-primary">
                    Manage candidates
                    <ArrowRight className="h-4 w-4 ml-1 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}

          {jobs?.length === 0 && (
            <div className="col-span-full py-20 text-center glass-card rounded-2xl">
              <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900">No jobs found</h3>
              <p className="text-slate-500 mt-1">Create your first job to start accepting resumes.</p>
            </div>
          )}
        </div>
      )}

      {/* Create Job Dialog */}
      <AnimatePresence>
        {isDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                <h2 className="text-xl font-display font-bold">Create New Job</h2>
                <button onClick={() => setIsDialogOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="p-6 max-h-[80vh] overflow-y-auto">
                <form id="create-job-form" onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Job Title</label>
                      <input required value={title} onChange={(e) => setTitle(e.target.value)} className="glass-input w-full px-4 py-2.5 rounded-xl border" placeholder="e.g. Senior Frontend Engineer" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Department</label>
                      <input required value={department} onChange={(e) => setDepartment(e.target.value)} className="glass-input w-full px-4 py-2.5 rounded-xl border" placeholder="e.g. Engineering" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Required Experience</label>
                    <input required value={experience} onChange={(e) => setExperience(e.target.value)} className="glass-input w-full px-4 py-2.5 rounded-xl border" placeholder="e.g. 3-5 Years" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Core Skills</label>
                    <input required value={skills} onChange={(e) => setSkills(e.target.value)} className="glass-input w-full px-4 py-2.5 rounded-xl border" placeholder="e.g. React, TypeScript, Node.js" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Description</label>
                    <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="glass-input w-full px-4 py-3 rounded-xl border resize-none" placeholder="Job responsibilities and requirements..." />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Matching Keywords (comma separated)</label>
                    <input required value={keywords} onChange={(e) => setKeywords(e.target.value)} className="glass-input w-full px-4 py-2.5 rounded-xl border" placeholder="e.g. React, Tailwind, GraphQL, Leadership" />
                    <p className="text-xs text-slate-500">AI will use these specific keywords to score incoming resumes.</p>
                  </div>
                </form>
              </div>

              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3">
                <button type="button" onClick={() => setIsDialogOpen(false)} className="px-5 py-2.5 text-slate-600 font-semibold hover:bg-slate-200 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" form="create-job-form" disabled={createJob.isPending} className="px-6 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold shadow-lg shadow-primary/25 disabled:opacity-50">
                  {createJob.isPending ? "Creating..." : "Create Job"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
