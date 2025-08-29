import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  birthdate: text("birthdate").notNull(),
  parentalConsent: boolean("parental_consent").notNull().default(false),
  password: text("password").notNull(),
  kindnessPoints: integer("kindness_points").notNull().default(0),
  level: integer("level").notNull().default(1),
  username: text("username").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  location: text("location").notNull(),
  website: text("website"),
  originalContent: jsonb("original_content"),
  aiImprovedContent: jsonb("ai_improved_content"),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  moderationReason: text("moderation_reason"),
  pointsAwarded: integer("points_awarded").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
});

export const kindnessQuotes = pgTable("kindness_quotes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quote: text("quote").notNull(),
  author: text("author").notNull(),
  isActive: boolean("is_active").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const participations = pgTable("participations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  postId: varchar("post_id").notNull().references(() => posts.id),
  joinedAt: timestamp("joined_at").defaultNow(),
  pointsEarned: integer("points_earned").default(0),
  status: text("status").notNull().default("joined"), // joined, completed, cancelled
});

export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  pointsAwarded: integer("points_awarded").notNull(),
  serviceTypes: jsonb("service_types").notNull(), // Array of possible service type outcomes
  createdAt: timestamp("created_at").defaultNow(),
});

export const quizQuestions = pgTable("quiz_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quizId: varchar("quiz_id").notNull().references(() => quizzes.id),
  questionNumber: integer("question_number").notNull(),
  questionText: text("question_text").notNull(),
  options: jsonb("options").notNull(), // Array of {text: string, serviceType: string}
  createdAt: timestamp("created_at").defaultNow(),
});

export const quizResults = pgTable("quiz_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  quizId: varchar("quiz_id").notNull().references(() => quizzes.id),
  answers: jsonb("answers").notNull(), // Array of selected option indices
  scores: jsonb("scores").notNull(), // Object with service type scores
  result: text("result").notNull(), // Winning service type(s)
  pointsEarned: integer("points_earned").notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  kindnessPoints: true,
  level: true,
  username: true, // Username is auto-generated
}).extend({
  name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name must be less than 50 characters"),
  birthdate: z.string().refine((date) => {
    const birth = new Date(date);
    const today = new Date();
    const age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    const finalAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate()) ? age - 1 : age;
    return finalAge < 18;
  }, { message: "Must be under 18 years old" }),
  email: z.string().email(),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
  parentalConsent: z.boolean().refine((val) => val === true, { message: "Parental consent is required" }),
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  authorId: true,
  originalContent: true,
  aiImprovedContent: true,
  status: true,
  moderationReason: true,
  pointsAwarded: true,
  createdAt: true,
  approvedAt: true,
}).extend({
  website: z.string().url().optional().or(z.literal("")),
});

export const insertQuoteSchema = createInsertSchema(kindnessQuotes).omit({
  id: true,
  createdAt: true,
  isActive: true,
});

export const insertParticipationSchema = createInsertSchema(participations).omit({
  id: true,
  joinedAt: true,
  pointsEarned: true,
});

export const insertQuizSchema = createInsertSchema(quizzes).omit({
  id: true,
  createdAt: true,
});

export const insertQuizQuestionSchema = createInsertSchema(quizQuestions).omit({
  id: true,
  createdAt: true,
});

export const insertQuizResultSchema = createInsertSchema(quizResults).omit({
  id: true,
  completedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type KindnessQuote = typeof kindnessQuotes.$inferSelect;
export type InsertKindnessQuote = z.infer<typeof insertQuoteSchema>;
export type Participation = typeof participations.$inferSelect;
export type InsertParticipation = z.infer<typeof insertParticipationSchema>;
export type Quiz = typeof quizzes.$inferSelect;
export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type QuizQuestion = typeof quizQuestions.$inferSelect;
export type InsertQuizQuestion = z.infer<typeof insertQuizQuestionSchema>;
export type QuizResult = typeof quizResults.$inferSelect;
export type InsertQuizResult = z.infer<typeof insertQuizResultSchema>;
