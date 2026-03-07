import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type ResumeUpdateInput } from "@shared/routes";

export function useResumes(jobId: number) {
  return useQuery({
    queryKey: [api.resumes.list.path, jobId],
    queryFn: async () => {
      const url = buildUrl(api.resumes.list.path, { jobId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch resumes");
      return api.resumes.list.responses[200].parse(await res.json());
    },
    enabled: !!jobId,
  });
}

export function useUploadResumes() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ jobId, files }: { jobId: number; files: File[] }) => {
      const formData = new FormData();
      files.forEach((file) => formData.append("resumes", file));

      const url = buildUrl(api.resumes.upload.path, { jobId });
      const res = await fetch(url, {
        method: api.resumes.upload.method,
        body: formData,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to upload resumes");
      return api.resumes.upload.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.resumes.list.path, variables.jobId] });
      queryClient.invalidateQueries({ queryKey: [api.analytics.get.path] });
    },
  });
}

export function useUpdateResumeGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, group }: { id: number; group: string }) => {
      const url = buildUrl(api.resumes.update.path, { id });
      const data: ResumeUpdateInput = { group };
      const res = await fetch(url, {
        method: api.resumes.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update resume group");
      return api.resumes.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.resumes.list.path, data.jobId] });
      queryClient.invalidateQueries({ queryKey: [api.analytics.get.path] });
    },
  });
}
