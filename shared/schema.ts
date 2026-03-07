import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
});

export const jobs = pgTable("jobs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  department: text("department").notNull(),
  experience: text("experience").notNull(),
  skills: text("skills").notNull(),
  description: text("description").notNull(),
  keywords: text("keywords").array().notNull(), // Array of keywords for matching
  createdAt: timestamp("created_at").defaultNow(),
});

export const resumes = pgTable("resumes", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull(),
  candidateName: text("candidate_name").notNull(),
  filename: text("filename").notNull(),
  textContent: text("text_content").notNull(),
  score: integer("score").notNull(),
  matchedKeywords: text("matched_keywords").array().notNull(),
  group: text("group").notNull().default('New'), // Highly Qualified, Medium Match, Low Match, Rejected, New
  extractedSkills: text("extracted_skills").array().notNull(),
  isDuplicate: boolean("is_duplicate").default(false),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

export const jobsRelations = relations(jobs, ({ one, many }) => ({
  user: one(users, {
    fields: [jobs.userId],
    references: [users.id],
  }),
  resumes: many(resumes),
}));

export const resumesRelations = relations(resumes, ({ one }) => ({
  job: one(jobs, {
    fields: [resumes.jobId],
    references: [jobs.id],
  }),
}));

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertJobSchema = createInsertSchema(jobs).omit({ id: true, createdAt: true });
export const insertResumeSchema = createInsertSchema(resumes).omit({ id: true, uploadedAt: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Job = typeof jobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;

export type Resume = typeof resumes.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;

export type CreateJobRequest = Omit<InsertJob, "userId">;
export type UpdateJobRequest = Partial<InsertJob>;

export type UpdateResumeRequest = Partial<InsertResume>;
