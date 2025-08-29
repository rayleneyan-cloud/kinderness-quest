import { 
  type User, type InsertUser, 
  type Post, type InsertPost, 
  type KindnessQuote, type InsertKindnessQuote, 
  type Participation, type InsertParticipation,
  type Quiz, type InsertQuiz,
  type QuizQuestion, type InsertQuizQuestion,
  type QuizResult, type InsertQuizResult,
  users, posts, kindnessQuotes, participations, quizzes, quizQuestions, quizResults 
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPoints(id: string, points: number): Promise<User | undefined>;
  
  // Posts
  getPost(id: string): Promise<Post | undefined>;
  getPosts(status?: string): Promise<Post[]>;
  getPostsByAuthor(authorId: string): Promise<Post[]>;
  createPost(post: InsertPost & { authorId: string }): Promise<Post>;
  updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined>;
  
  // Quotes
  getTodayQuote(): Promise<KindnessQuote | undefined>;
  createQuote(quote: InsertKindnessQuote): Promise<KindnessQuote>;
  setActiveQuote(id: string): Promise<void>;
  
  // Leaderboard
  getLeaderboard(limit?: number): Promise<User[]>;
  
  // Participations
  getUserParticipations(userId: string): Promise<Participation[]>;
  joinEvent(userId: string, postId: string): Promise<Participation>;
  hasUserJoined(userId: string, postId: string): Promise<boolean>;
  
  // Quizzes
  getQuizzes(): Promise<Quiz[]>;
  getQuiz(id: string): Promise<Quiz | undefined>;
  getQuizQuestions(quizId: string): Promise<QuizQuestion[]>;
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion>;
  submitQuizResult(result: InsertQuizResult): Promise<QuizResult>;
  getUserQuizResults(userId: string): Promise<QuizResult[]>;
  hasUserTakenQuiz(userId: string, quizId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  constructor() {
    // Initialize with some default quotes if needed
    this.initializeQuotes();
  }

  private async initializeQuotes() {
    // Check if quotes already exist
    const existingQuotes = await db.select().from(kindnessQuotes).limit(1);
    if (existingQuotes.length > 0) return;

    const defaultQuotes = [
      { quote: "No act of kindness, no matter how small, is ever wasted.", author: "Aesop" },
      { quote: "The best way to find yourself is to lose yourself in the service of others.", author: "Mahatma Gandhi" },
      { quote: "We make a living by what we get, but we make a life by what we give.", author: "Norman MacEwan" },
    ];

    for (const quoteData of defaultQuotes) {
      await this.createQuote(quoteData);
    }
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Generate username from email
    const username = insertUser.email.split('@')[0] + Math.floor(Math.random() * 1000);
    
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        username,
      })
      .returning();
    return user;
  }

  async updateUserPoints(id: string, points: number): Promise<User | undefined> {
    const user = await this.getUser(id);
    if (!user) return undefined;

    const newPoints = user.kindnessPoints + points;
    const newLevel = Math.floor(newPoints / 100) + 1; // Level up every 100 points

    const [updatedUser] = await db
      .update(users)
      .set({
        kindnessPoints: newPoints,
        level: newLevel,
      })
      .where(eq(users.id, id))
      .returning();
    
    return updatedUser || undefined;
  }

  // Posts
  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post || undefined;
  }

  async getPosts(status?: string): Promise<Post[]> {
    if (status) {
      const result = await db
        .select()
        .from(posts)
        .where(eq(posts.status, status))
        .orderBy(desc(posts.createdAt));
      return result;
    }
    
    const result = await db
      .select()
      .from(posts)
      .orderBy(desc(posts.createdAt));
    return result;
  }

  async getPostsByAuthor(authorId: string): Promise<Post[]> {
    const result = await db
      .select()
      .from(posts)
      .where(eq(posts.authorId, authorId))
      .orderBy(desc(posts.createdAt));
    return result;
  }

  async createPost(postData: InsertPost & { authorId: string }): Promise<Post> {
    const [post] = await db
      .insert(posts)
      .values({
        ...postData,
        originalContent: {
          title: postData.title,
          description: postData.description,
        },
      })
      .returning();
    return post;
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined> {
    const [updatedPost] = await db
      .update(posts)
      .set(updates)
      .where(eq(posts.id, id))
      .returning();
    
    return updatedPost || undefined;
  }

  // Quotes
  async getTodayQuote(): Promise<KindnessQuote | undefined> {
    // First try to get an active quote
    const [activeQuote] = await db
      .select()
      .from(kindnessQuotes)
      .where(eq(kindnessQuotes.isActive, true))
      .limit(1);
    
    if (activeQuote) return activeQuote;
    
    // If no active quote, return a random one
    const allQuotes = await db.select().from(kindnessQuotes);
    if (allQuotes.length > 0) {
      return allQuotes[Math.floor(Math.random() * allQuotes.length)];
    }
    
    return undefined;
  }

  async createQuote(insertQuote: InsertKindnessQuote): Promise<KindnessQuote> {
    const [quote] = await db
      .insert(kindnessQuotes)
      .values(insertQuote)
      .returning();
    return quote;
  }

  async setActiveQuote(id: string): Promise<void> {
    // Deactivate all quotes
    await db
      .update(kindnessQuotes)
      .set({ isActive: false });
    
    // Activate the selected quote
    await db
      .update(kindnessQuotes)
      .set({ isActive: true })
      .where(eq(kindnessQuotes.id, id));
  }

  // Leaderboard
  async getLeaderboard(limit = 10): Promise<User[]> {
    const result = await db
      .select()
      .from(users)
      .orderBy(desc(users.kindnessPoints))
      .limit(limit);
    return result;
  }

  // Participations
  async getUserParticipations(userId: string): Promise<Participation[]> {
    const result = await db
      .select()
      .from(participations)
      .where(eq(participations.userId, userId))
      .orderBy(desc(participations.joinedAt));
    return result;
  }

  async joinEvent(userId: string, postId: string): Promise<Participation> {
    // Check if user already joined
    const existing = await this.hasUserJoined(userId, postId);
    if (existing) {
      throw new Error("You have already joined this quest!");
    }

    // Get the post to determine points to award
    const post = await this.getPost(postId);
    if (!post) {
      throw new Error("Quest not found!");
    }

    // Award 25 kindness points for joining any quest
    const joinPoints = 25;

    // Create participation record
    const [participation] = await db
      .insert(participations)
      .values({
        userId,
        postId,
        pointsEarned: joinPoints,
        status: "joined",
      })
      .returning();

    // Award points to user
    await this.updateUserPoints(userId, joinPoints);

    return participation;
  }

  async hasUserJoined(userId: string, postId: string): Promise<boolean> {
    const [existing] = await db
      .select()
      .from(participations)
      .where(and(
        eq(participations.userId, userId),
        eq(participations.postId, postId)
      ))
      .limit(1);
    
    return !!existing;
  }

  // Quiz methods
  async getQuizzes(): Promise<Quiz[]> {
    const result = await db.select().from(quizzes);
    return result;
  }

  async getQuiz(id: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id));
    return quiz || undefined;
  }

  async getQuizQuestions(quizId: string): Promise<QuizQuestion[]> {
    const result = await db
      .select()
      .from(quizQuestions)
      .where(eq(quizQuestions.quizId, quizId))
      .orderBy(quizQuestions.questionNumber);
    return result;
  }

  async createQuiz(quiz: InsertQuiz): Promise<Quiz> {
    const [newQuiz] = await db.insert(quizzes).values(quiz).returning();
    return newQuiz;
  }

  async createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion> {
    const [newQuestion] = await db.insert(quizQuestions).values(question).returning();
    return newQuestion;
  }

  async submitQuizResult(result: InsertQuizResult): Promise<QuizResult> {
    const [newResult] = await db.insert(quizResults).values(result).returning();
    
    // Award points to user
    await this.updateUserPoints(result.userId, result.pointsEarned);
    
    return newResult;
  }

  async getUserQuizResults(userId: string): Promise<QuizResult[]> {
    const result = await db
      .select()
      .from(quizResults)
      .where(eq(quizResults.userId, userId))
      .orderBy(desc(quizResults.completedAt));
    return result;
  }

  async hasUserTakenQuiz(userId: string, quizId: string): Promise<boolean> {
    const [existing] = await db
      .select()
      .from(quizResults)
      .where(and(
        eq(quizResults.userId, userId),
        eq(quizResults.quizId, quizId)
      ))
      .limit(1);
    
    return !!existing;
  }
}

// Keep MemStorage for reference but use DatabaseStorage as default
export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private posts: Map<string, Post>;
  private quotes: Map<string, KindnessQuote>;
  private activeQuoteId: string | null;

  constructor() {
    this.users = new Map();
    this.posts = new Map();
    this.quotes = new Map();
    this.activeQuoteId = null;
    
    // Initialize with some default quotes
    this.initializeQuotes();
  }

  private async initializeQuotes() {
    const defaultQuotes = [
      { quote: "No act of kindness, no matter how small, is ever wasted.", author: "Aesop" },
      { quote: "The best way to find yourself is to lose yourself in the service of others.", author: "Mahatma Gandhi" },
      { quote: "We make a living by what we get, but we make a life by what we give.", author: "Norman MacEwan" },
    ];

    for (const quoteData of defaultQuotes) {
      await this.createQuote(quoteData);
    }
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    // Generate username from email
    const username = insertUser.email.split('@')[0] + Math.floor(Math.random() * 1000);
    
    const user: User = {
      ...insertUser,
      id,
      username,
      kindnessPoints: 0,
      level: 1,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserPoints(id: string, points: number): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser: User = {
      ...user,
      kindnessPoints: user.kindnessPoints + points,
      level: Math.floor((user.kindnessPoints + points) / 100) + 1, // Level up every 100 points
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Posts
  async getPost(id: string): Promise<Post | undefined> {
    return this.posts.get(id);
  }

  async getPosts(status?: string): Promise<Post[]> {
    const posts = Array.from(this.posts.values());
    if (status) {
      return posts.filter(post => post.status === status);
    }
    return posts.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getPostsByAuthor(authorId: string): Promise<Post[]> {
    return Array.from(this.posts.values())
      .filter(post => post.authorId === authorId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createPost(postData: InsertPost & { authorId: string }): Promise<Post> {
    const id = randomUUID();
    const post: Post = {
      ...postData,
      id,
      website: postData.website || null,
      originalContent: {
        title: postData.title,
        description: postData.description,
      },
      aiImprovedContent: null,
      status: "pending",
      moderationReason: null,
      pointsAwarded: 0,
      createdAt: new Date(),
      approvedAt: null,
    };
    this.posts.set(id, post);
    return post;
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined> {
    const post = this.posts.get(id);
    if (!post) return undefined;

    const updatedPost: Post = { ...post, ...updates };
    this.posts.set(id, updatedPost);
    return updatedPost;
  }

  // Quotes
  async getTodayQuote(): Promise<KindnessQuote | undefined> {
    if (this.activeQuoteId) {
      return this.quotes.get(this.activeQuoteId);
    }
    
    // If no active quote, return a random one
    const quotes = Array.from(this.quotes.values());
    if (quotes.length > 0) {
      return quotes[Math.floor(Math.random() * quotes.length)];
    }
    
    return undefined;
  }

  async createQuote(insertQuote: InsertKindnessQuote): Promise<KindnessQuote> {
    const id = randomUUID();
    const quote: KindnessQuote = {
      ...insertQuote,
      id,
      isActive: false,
      createdAt: new Date(),
    };
    this.quotes.set(id, quote);
    return quote;
  }

  async setActiveQuote(id: string): Promise<void> {
    // Deactivate all quotes
    const quotes = Array.from(this.quotes.values());
    for (const quote of quotes) {
      quote.isActive = false;
    }
    
    // Activate the selected quote
    const quote = this.quotes.get(id);
    if (quote) {
      quote.isActive = true;
      this.activeQuoteId = id;
    }
  }

  // Leaderboard
  async getLeaderboard(limit = 10): Promise<User[]> {
    return Array.from(this.users.values())
      .sort((a, b) => b.kindnessPoints - a.kindnessPoints)
      .slice(0, limit);
  }

  // Participations (stub methods for MemStorage)
  async getUserParticipations(userId: string): Promise<Participation[]> {
    // MemStorage stub - not implemented
    return [];
  }

  async joinEvent(userId: string, postId: string): Promise<Participation> {
    // MemStorage stub - throw error to encourage database usage
    throw new Error("Join functionality requires database storage");
  }

  async hasUserJoined(userId: string, postId: string): Promise<boolean> {
    // MemStorage stub - always return false
    return false;
  }

  // Quiz methods (MemStorage implementations)
  async getQuizzes(): Promise<Quiz[]> {
    return []; // MemStorage doesn't store quizzes
  }

  async getQuiz(id: string): Promise<Quiz | undefined> {
    return undefined; // MemStorage doesn't store quizzes
  }

  async getQuizQuestions(quizId: string): Promise<QuizQuestion[]> {
    return []; // MemStorage doesn't store quiz questions
  }

  async createQuiz(quiz: InsertQuiz): Promise<Quiz> {
    throw new Error("MemStorage doesn't support quiz creation");
  }

  async createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion> {
    throw new Error("MemStorage doesn't support quiz question creation");
  }

  async submitQuizResult(result: InsertQuizResult): Promise<QuizResult> {
    throw new Error("MemStorage doesn't support quiz results");
  }

  async getUserQuizResults(userId: string): Promise<QuizResult[]> {
    return []; // MemStorage doesn't store quiz results
  }

  async hasUserTakenQuiz(userId: string, quizId: string): Promise<boolean> {
    return false; // MemStorage doesn't track quiz completion
  }
}

export const storage = new DatabaseStorage();
