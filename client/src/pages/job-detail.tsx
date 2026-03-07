import { useState, useCallback, useEffect } from "react";
import { useRoute } from "wouter";
import { useJob } from "@/hooks/use-jobs";
import { useResumes, useUploadResumes, useUpdateResumeGroup } from "@/hooks/use-resumes";
import { api, buildUrl, type Resume } from "@shared/routes";
import { Layout } from "@/components/layout";
import { ResumeViewer } from "@/components/resume-viewer";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Download, FileText, ChevronLeft, Loader2 } from "lucide-react";
import { Link } from "wouter";

const COLUMNS = ["New", "Highly Qualified", "Medium Match", "Low Match", "Rejected"];

export default function JobDetailPage() {
  const [, params] = useRoute("/jobs/:id");
  const jobId = parseInt(params?.id || "0");
  
  const { data: job, isLoading: jobLoading } = useJob(jobId);
  const { data: resumes, isLoading: resumesLoading } = useResumes(jobId);
  const uploadResumes = useUploadResumes();
  const updateGroup = useUpdateResumeGroup();

  const [localResumes, setLocalResumes] = useState<Resume[]>([]);
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);

  // Sync local state with remote data for smooth drag and drop
  useEffect(() => {
    if (resumes) {
      setLocalResumes(resumes);
    }
  }, [resumes]);

  // File Upload Logic
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      uploadResumes.mutate({ jobId, files: acceptedFiles });
    }
  }, [jobId, uploadResumes]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    }
  });

  // Drag and Drop Logic
  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    // Optimistic Update
    const draggedResumeId = parseInt(draggableId);
    const newGroup = destination.droppableId;
    
    setLocalResumes(prev => 
      prev.map(r => r.id === draggedResumeId ? { ...r, group: newGroup } : r)
    );

    // API Call
    updateGroup.mutate({ id: draggedResumeId, group: newGroup });
  };

  const handleExport = () => {
    window.open(buildUrl(api.resumes.export.path, { jobId }), "_blank");
  };

  if (jobLoading || resumesLoading) {
    return (
      <Layout>
        <div className="flex justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!job) {
    return <Layout>Job not found.</Layout>;
  }

  // Group resumes for Kanban
  const groupedResumes = COLUMNS.reduce((acc, col) => {
    acc[col] = localResumes.filter(r => r.group === col).sort((a, b) => b.score - a.score);
    return acc;
  }, {} as Record<string, Resume[]>);

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <Link href="/jobs" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-primary mb-4 transition-colors">
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Jobs
        </Link>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-display font-bold text-slate-900">{job.title}</h1>
              <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full">
                {job.department}
              </span>
            </div>
            <p className="text-slate-500 max-w-2xl text-sm mt-2">{job.description}</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={handleExport}
              className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold shadow-sm transition-all flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <div 
        {...getRootProps()} 
        className={`mb-8 p-8 rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center text-center cursor-pointer
          ${isDragActive ? 'border-primary bg-primary/5' : 'border-slate-300 hover:border-primary/50 bg-slate-50/50'}
          ${uploadResumes.isPending ? 'opacity-50 pointer-events-none' : ''}
        `}
      >
        <input {...getInputProps()} />
        <div className={`p-4 rounded-full mb-4 ${isDragActive ? 'bg-primary/20 text-primary' : 'bg-white shadow-sm text-slate-400'}`}>
          {uploadResumes.isPending ? <Loader2 className="h-8 w-8 animate-spin" /> : <UploadCloud className="h-8 w-8" />}
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-1">
          {uploadResumes.isPending ? "Analyzing resumes with AI..." : "Upload Resumes"}
        </h3>
        <p className="text-slate-500 text-sm max-w-md">
          Drag & drop PDF or DOCX files here, or click to browse. Our AI will automatically parse, score, and group candidates based on your keywords.
        </p>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-6 overflow-x-auto pb-8 min-h-[600px] snap-x">
          {COLUMNS.map((col) => (
            <div key={col} className="w-80 min-w-[320px] flex flex-col bg-slate-100/50 rounded-2xl p-4 snap-start border border-slate-200/50">
              <div className="flex items-center justify-between mb-4 px-2">
                <h3 className="font-bold text-slate-700 flex items-center gap-2">
                  {col}
                  <span className="bg-white text-xs px-2 py-0.5 rounded-full shadow-sm text-slate-500 border border-slate-100">
                    {groupedResumes[col]?.length || 0}
                  </span>
                </h3>
              </div>

              <Droppable droppableId={col}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 flex flex-col gap-3 min-h-[150px] transition-colors rounded-xl ${snapshot.isDraggingOver ? 'bg-slate-200/50' : ''}`}
                  >
                    {groupedResumes[col]?.map((resume, index) => (
                      <Draggable key={resume.id} draggableId={resume.id.toString()} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => setSelectedResume(resume)}
                            style={{...provided.draggableProps.style}}
                            className={`glass-card p-4 rounded-xl cursor-pointer ${snapshot.isDragging ? 'shadow-2xl ring-2 ring-primary/20 rotate-2' : ''}`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold text-slate-900 truncate pr-2">{resume.candidateName}</h4>
                              <div className={`text-xs font-bold px-2 py-1 rounded-md ${
                                resume.score >= 80 ? 'bg-emerald-100 text-emerald-700' :
                                resume.score >= 60 ? 'bg-amber-100 text-amber-700' :
                                'bg-rose-100 text-rose-700'
                              }`}>
                                {resume.score}%
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-1 text-xs text-slate-500 mb-3 truncate">
                              <FileText className="h-3 w-3" />
                              {resume.filename}
                            </div>

                            <div className="flex flex-wrap gap-1 mt-auto">
                              {resume.extractedSkills.slice(0, 3).map((skill, i) => (
                                <span key={i} className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200/60 truncate max-w-[90px]">
                                  {skill}
                                </span>
                              ))}
                              {resume.extractedSkills.length > 3 && (
                                <span className="text-[10px] font-medium text-slate-400 px-1 py-0.5">
                                  +{resume.extractedSkills.length - 3}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      <ResumeViewer 
        resume={selectedResume} 
        onClose={() => setSelectedResume(null)} 
        jobKeywords={job.keywords}
      />
    </Layout>
  );
}
