import { type User, type InsertUser, type Post, type InsertPost, type KindnessQuote, type InsertKindnessQuote } from "@shared/schema";
import { randomUUID } from "crypto";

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
}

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
    for (const quote of this.quotes.values()) {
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
}

export const storage = new MemStorage();
