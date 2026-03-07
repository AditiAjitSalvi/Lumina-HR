import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";

// Configure multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // --- Auth Routes ---
  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existingUser = await storage.getUserByEmail(input.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already in use" });
      }
      const user = await storage.createUser(input);
      
      // In a real app, setup session here
      // req.session.userId = user.id;

      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByEmail(input.email);
      
      if (!user || user.password !== input.password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // In a real app, setup session here
      // req.session.userId = user.id;

      res.status(200).json(user);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get(api.auth.me.path, async (req, res) => {
    // Mock user for MVP, replace with real session
    const users = await storage.getAllUsers();
    if (users.length > 0) {
      res.json(users[0]);
    } else {
      res.status(401).json({ message: "Not authenticated" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    // req.session.destroy()
    res.json({ message: "Logged out" });
  });

  // --- Jobs Routes ---
  app.get(api.jobs.list.path, async (req, res) => {
    const jobs = await storage.getJobs();
    res.json(jobs);
  });

  app.post(api.jobs.create.path, async (req, res) => {
    try {
      const input = api.jobs.create.input.parse(req.body);
      
      // Mock user ID for MVP
      const users = await storage.getAllUsers();
      let userId = 1;
      if (users.length > 0) {
        userId = users[0].id;
      } else {
        const u = await storage.createUser({ email: 'test@test.com', password: 'password', name: 'Test User' });
        userId = u.id;
      }

      const job = await storage.createJob({ ...input, userId });
      res.status(201).json(job);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.jobs.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const job = await storage.getJob(id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json(job);
  });

  // --- Resumes Routes ---
  app.get(api.resumes.list.path, async (req, res) => {
    const jobId = parseInt(req.params.jobId);
    const resumes = await storage.getResumesByJob(jobId);
    res.json(resumes);
  });

  app.post(api.resumes.upload.path, upload.array('resumes'), async (req, res) => {
    try {
      const jobId = parseInt(req.params.jobId);
      const job = await storage.getJob(jobId);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }

      if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const uploadedResumes = [];
      const keywords = job.keywords.map(k => k.toLowerCase());

      for (const file of req.files) {
        // Mocking text extraction for now
        const textContent = "This is a mocked resume content containing skills like python, machine learning, and data analysis.";
        
        // Mock scoring logic
        const contentLower = textContent.toLowerCase();
        const matchedKeywords = keywords.filter(k => contentLower.includes(k));
        const score = keywords.length > 0 ? Math.round((matchedKeywords.length / keywords.length) * 100) : 0;
        
        // Group logic based on score
        let group = "New";
        if (score >= 80) group = "Highly Qualified";
        else if (score >= 50) group = "Medium Match";
        else if (score >= 20) group = "Low Match";
        else group = "Rejected";

        const resume = await storage.createResume({
          jobId,
          candidateName: file.originalname.split('.')[0] || "Unknown",
          filename: file.originalname,
          textContent,
          score,
          matchedKeywords,
          group,
          extractedSkills: ["Python", "Machine Learning", "Data Analysis"],
          isDuplicate: false,
        });

        uploadedResumes.push(resume);
      }

      res.status(201).json(uploadedResumes);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch(api.resumes.update.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.resumes.update.input.parse(req.body);
      
      const updated = await storage.updateResume(id, input);
      if (!updated) {
        return res.status(404).json({ message: "Resume not found" });
      }
      
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.resumes.export.path, async (req, res) => {
    const jobId = parseInt(req.params.jobId);
    const resumes = await storage.getResumesByJob(jobId);
    
    // In a real app, generate excel/csv using exceljs here
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="resumes-export-job-${jobId}.csv"`);
    
    let csv = "Name,Filename,Score,Group,Matched Keywords\\n";
    resumes.forEach(r => {
      csv += `"${r.candidateName}","${r.filename}",${r.score},"${r.group}","${r.matchedKeywords.join(', ')}"\n`;
    });
    
    res.send(csv);
  });

  // --- Analytics ---
  app.get(api.analytics.get.path, async (req, res) => {
    const jobs = await storage.getJobs();
    let totalResumes = 0;
    let shortlistedCount = 0;
    const skillCounts: Record<string, number> = {};

    for (const job of jobs) {
      const resumes = await storage.getResumesByJob(job.id);
      totalResumes += resumes.length;
      shortlistedCount += resumes.filter(r => r.group === 'Highly Qualified' || r.group === 'Medium Match').length;
      
      resumes.forEach(r => {
        r.extractedSkills.forEach(s => {
          skillCounts[s] = (skillCounts[s] || 0) + 1;
        });
      });
    }

    const topSkills = Object.entries(skillCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    res.json({
      totalJobs: jobs.length,
      totalResumes,
      shortlistedCount,
      topSkills,
    });
  });

  // Seed database
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const users = await storage.getAllUsers();
  let seedUserId = 1;
  if (users.length === 0) {
    const user = await storage.createUser({
      email: "hr@company.com",
      password: "password123",
      name: "HR Admin"
    });
    seedUserId = user.id;
  } else {
    seedUserId = users[0].id;
  }

  const jobs = await storage.getJobs();
  if (jobs.length === 0) {
    const job1 = await storage.createJob({
      userId: seedUserId,
      title: "Senior Software Engineer",
      department: "Engineering",
      experience: "5+ years",
      skills: "React, Node.js, TypeScript",
      description: "Looking for an experienced full-stack engineer.",
      keywords: ["react", "node.js", "typescript", "postgresql", "api"]
    });

    const job2 = await storage.createJob({
      userId: seedUserId,
      title: "Data Scientist",
      department: "Data",
      experience: "3+ years",
      skills: "Python, Machine Learning, SQL",
      description: "Data scientist to build predictive models.",
      keywords: ["python", "machine learning", "sql", "data analysis", "nlp"]
    });

    await storage.createResume({
      jobId: job1.id,
      candidateName: "Alice Smith",
      filename: "Alice_Smith_Resume.pdf",
      textContent: "Experienced in React, Node.js and building scalable APIs using PostgreSQL.",
      score: 80,
      matchedKeywords: ["react", "node.js", "postgresql", "api"],
      group: "Highly Qualified",
      extractedSkills: ["React", "Node.js", "PostgreSQL", "API"],
      isDuplicate: false,
    });

    await storage.createResume({
      jobId: job1.id,
      candidateName: "Bob Jones",
      filename: "Bob_Resume_2024.docx",
      textContent: "Frontend developer with experience in React and some backend with PHP.",
      score: 20,
      matchedKeywords: ["react"],
      group: "Low Match",
      extractedSkills: ["React", "PHP"],
      isDuplicate: false,
    });

    await storage.createResume({
      jobId: job2.id,
      candidateName: "Charlie Brown",
      filename: "C_Brown_CV.pdf",
      textContent: "Data analyst skilled in Python, SQL and some machine learning techniques for NLP.",
      score: 100,
      matchedKeywords: ["python", "machine learning", "sql", "data analysis", "nlp"],
      group: "New",
      extractedSkills: ["Python", "SQL", "Machine Learning", "NLP"],
      isDuplicate: false,
    });
  }
}
