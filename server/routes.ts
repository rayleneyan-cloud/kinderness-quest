import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertPostSchema, 
  insertQuoteSchema,
  insertQuizSchema,
  insertQuizQuestionSchema,
  insertQuizResultSchema,
  type User 
} from "@shared/schema";
import { moderateAndImprovePost, generateDailyQuote } from "./services/openai";
import bcrypt from "bcrypt";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists with this email" });
      }
      
      // Hash password before storing
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(userData.password, saltRounds);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword
      });
      res.json({ user: { id: user.id, email: user.email, name: user.name, username: user.username, kindnessPoints: user.kindnessPoints, level: user.level } });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      
      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      
      res.json({ user: { id: user.id, email: user.email, name: user.name, username: user.username, kindnessPoints: user.kindnessPoints, level: user.level } });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });

  app.get("/api/auth/user/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          name: user.name,
          username: user.username, 
          kindnessPoints: user.kindnessPoints, 
          level: user.level 
        } 
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get user" });
    }
  });

  // Posts routes
  app.get("/api/posts", async (req, res) => {
    try {
      const status = req.query.status as string;
      const posts = await storage.getPosts(status);
      
      // Get author info for each post
      const postsWithAuthors = await Promise.all(
        posts.map(async (post) => {
          const author = await storage.getUser(post.authorId);
          return {
            ...post,
            author: author ? { username: author.username, level: author.level } : null
          };
        })
      );
      
      res.json({ posts: postsWithAuthors });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get posts" });
    }
  });

  app.post("/api/posts", async (req, res) => {
    try {
      const postData = insertPostSchema.parse(req.body);
      const { authorId } = req.body;
      
      if (!authorId) {
        return res.status(400).json({ message: "Author ID is required" });
      }
      
      // Verify author exists
      const author = await storage.getUser(authorId);
      if (!author) {
        return res.status(404).json({ message: "Author not found" });
      }
      
      // Create post
      const post = await storage.createPost({ ...postData, authorId });
      
      // Moderate with AI
      try {
        const moderation = await moderateAndImprovePost(
          postData.title,
          postData.description,
          postData.category
        );
        
        // Update post with moderation results
        const updatedPost = await storage.updatePost(post.id, {
          title: moderation.improvedTitle,
          description: moderation.improvedDescription,
          aiImprovedContent: {
            title: moderation.improvedTitle,
            description: moderation.improvedDescription,
          },
          status: moderation.isApproved ? "approved" : "rejected",
          moderationReason: moderation.reason,
          pointsAwarded: moderation.pointsAwarded,
          approvedAt: moderation.isApproved ? new Date() : null,
        });
        
        // Award points if approved
        if (moderation.isApproved && moderation.pointsAwarded > 0) {
          await storage.updateUserPoints(authorId, moderation.pointsAwarded);
        }
        
        res.json({ 
          post: updatedPost,
          moderation: {
            isApproved: moderation.isApproved,
            reason: moderation.reason,
            pointsAwarded: moderation.pointsAwarded,
          }
        });
      } catch (moderationError) {
        // If AI moderation fails, keep post as pending
        res.json({ 
          post,
          moderation: {
            isApproved: false,
            reason: "Moderation service temporarily unavailable",
            pointsAwarded: 0,
          }
        });
      }
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create post" });
    }
  });

  app.get("/api/posts/user/:userId", async (req, res) => {
    try {
      const posts = await storage.getPostsByAuthor(req.params.userId);
      res.json({ posts });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get user posts" });
    }
  });

  app.post("/api/posts/:postId/approve", async (req, res) => {
    try {
      const { postId } = req.params;
      
      // Get the post to verify it exists and get author info
      const posts = await storage.getPosts();
      const post = posts.find(p => p.id === postId);
      
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      if (post.status !== "pending") {
        return res.status(400).json({ message: "Post is not pending approval" });
      }
      
      // Manually approve the post with default points
      const pointsToAward = 50; // Default points for manual approval
      
      const updatedPost = await storage.updatePost(postId, {
        status: "approved",
        pointsAwarded: pointsToAward,
        approvedAt: new Date(),
        moderationReason: "Manually approved during testing"
      });
      
      // Award points to the author
      await storage.updateUserPoints(post.authorId, pointsToAward);
      
      res.json({ 
        post: updatedPost,
        pointsAwarded: pointsToAward,
        message: "Post approved successfully"
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to approve post" });
    }
  });

  // Quotes routes
  app.get("/api/quotes/today", async (req, res) => {
    try {
      let quote = await storage.getTodayQuote();
      
      // If no quote, generate one with AI
      if (!quote) {
        try {
          const aiQuote = await generateDailyQuote();
          quote = await storage.createQuote(aiQuote);
          await storage.setActiveQuote(quote.id);
        } catch (error) {
          // Fallback quote
          quote = await storage.createQuote({
            quote: "No act of kindness, no matter how small, is ever wasted.",
            author: "Aesop"
          });
          await storage.setActiveQuote(quote.id);
        }
      }
      
      res.json({ quote });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get today's quote" });
    }
  });

  app.post("/api/quotes/generate", async (req, res) => {
    try {
      const aiQuote = await generateDailyQuote();
      const quote = await storage.createQuote(aiQuote);
      await storage.setActiveQuote(quote.id);
      
      res.json({ quote });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to generate quote" });
    }
  });

  // Participation routes
  app.post("/api/posts/:postId/join", async (req, res) => {
    try {
      const { postId } = req.params;
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }

      // Check if user exists
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if post exists and is approved
      const post = await storage.getPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Quest not found" });
      }

      if (post.status !== "approved") {
        return res.status(400).json({ message: "Quest is not available for joining" });
      }

      // Join the quest
      const participation = await storage.joinEvent(userId, postId);
      
      // Get updated user points
      const updatedUser = await storage.getUser(userId);
      
      res.json({
        participation,
        pointsEarned: participation.pointsEarned,
        totalPoints: updatedUser?.kindnessPoints || 0,
        message: `Successfully joined quest! You earned ${participation.pointsEarned} Kindness Points!`
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to join quest" });
    }
  });

  app.get("/api/users/:userId/participations", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const participations = await storage.getUserParticipations(userId);
      
      // Get post details for each participation
      const participationsWithPosts = await Promise.all(
        participations.map(async (participation) => {
          const post = await storage.getPost(participation.postId);
          return {
            ...participation,
            post
          };
        })
      );
      
      res.json({ participations: participationsWithPosts });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get user participations" });
    }
  });

  // Leaderboard routes
  app.get("/api/leaderboard", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const users = await storage.getLeaderboard(limit);
      
      res.json({ 
        leaderboard: users.map(user => ({
          id: user.id,
          username: user.username,
          kindnessPoints: user.kindnessPoints,
          level: user.level,
        }))
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get leaderboard" });
    }
  });

  // Stats routes
  app.get("/api/stats", async (req, res) => {
    try {
      const approvedPosts = await storage.getPosts("approved");
      const allUsers = await storage.getLeaderboard(1000); // Get all users
      const totalPoints = allUsers.reduce((sum, user) => sum + user.kindnessPoints, 0);
      
      res.json({
        stats: {
          activeOpportunities: approvedPosts.length,
          totalHeroes: allUsers.length,
          totalKindnessPoints: totalPoints,
        }
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get stats" });
    }
  });

  // Quiz routes
  app.get("/api/quizzes", async (req, res) => {
    try {
      const quizzes = await storage.getQuizzes();
      res.json({ quizzes });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch quizzes" });
    }
  });

  app.get("/api/quizzes/:id", async (req, res) => {
    try {
      const quiz = await storage.getQuiz(req.params.id);
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found" });
      }
      
      const questions = await storage.getQuizQuestions(req.params.id);
      res.json({ quiz, questions });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch quiz" });
    }
  });

  app.post("/api/quizzes/:id/submit", async (req, res) => {
    try {
      const { userId, answers } = req.body;
      
      if (!answers || !Array.isArray(answers)) {
        return res.status(400).json({ message: "Answers are required" });
      }

      // Check if user has already taken this quiz (only if user is logged in)
      if (userId) {
        const hasAlreadyTaken = await storage.hasUserTakenQuiz(userId, req.params.id);
        if (hasAlreadyTaken) {
          return res.status(400).json({ message: "You have already taken this quiz" });
        }
      }

      const quiz = await storage.getQuiz(req.params.id);
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found" });
      }

      const questions = await storage.getQuizQuestions(req.params.id);
      
      // Calculate scores based on quiz type
      let scores: Record<string, number> = {};
      let result: string;
      let pointsEarned = quiz.pointsAwarded;

      if (quiz.name === "How Kind You Are Quiz") {
        // Points-based scoring for Kindness Quiz
        let totalKindnessPoints = 0;
        
        answers.forEach((answerIndex: number, questionIndex: number) => {
          const question = questions[questionIndex];
          if (question && Array.isArray(question.options) && question.options[answerIndex]) {
            const selectedOption = question.options[answerIndex] as { text: string; points: number };
            totalKindnessPoints += selectedOption.points || 0;
          }
        });

        // Determine kindness level based on total points
        if (totalKindnessPoints >= 180) {
          result = "Extremely Kind";
        } else if (totalKindnessPoints >= 140) {
          result = "Very Kind";
        } else if (totalKindnessPoints >= 100) {
          result = "Kind";
        } else {
          result = "Getting There";
        }

        scores = { "Kindness Points": totalKindnessPoints };
        pointsEarned = quiz.pointsAwarded;

      } else if (quiz.name === "Animal Kindness Quiz") {
        // Points-based scoring for Animal Quiz
        let totalAnimalPoints = 0;
        
        answers.forEach((answerIndex: number, questionIndex: number) => {
          const question = questions[questionIndex];
          if (question && Array.isArray(question.options) && question.options[answerIndex]) {
            const selectedOption = question.options[answerIndex] as { text: string; points: number };
            totalAnimalPoints += selectedOption.points || 0;
          }
        });

        // Determine animal kindness level based on total points
        if (totalAnimalPoints >= 85) {
          result = "Animal Lover";
        } else if (totalAnimalPoints >= 65) {
          result = "Animal Friend";
        } else if (totalAnimalPoints >= 45) {
          result = "Animal Helper";
        } else {
          result = "Getting Started";
        }

        scores = { "Animal Kindness Points": totalAnimalPoints };
        pointsEarned = quiz.pointsAwarded;

      } else if (quiz.name === "Environment Kindness Quiz") {
        // Points-based scoring for Environment Quiz
        let totalEnvironmentPoints = 0;
        
        answers.forEach((answerIndex: number, questionIndex: number) => {
          const question = questions[questionIndex];
          if (question && Array.isArray(question.options) && question.options[answerIndex]) {
            const selectedOption = question.options[answerIndex] as { text: string; points: number };
            totalEnvironmentPoints += selectedOption.points || 0;
          }
        });

        // Determine environment kindness level based on total points
        if (totalEnvironmentPoints >= 85) {
          result = "Eco Champion";
        } else if (totalEnvironmentPoints >= 65) {
          result = "Green Friend";
        } else if (totalEnvironmentPoints >= 45) {
          result = "Earth Helper";
        } else {
          result = "Getting Started";
        }

        scores = { "Environment Kindness Points": totalEnvironmentPoints };
        pointsEarned = quiz.pointsAwarded;

      } else if (quiz.name === "Education Kindness Quiz") {
        // Points-based scoring for Education Quiz
        let totalEducationPoints = 0;
        
        answers.forEach((answerIndex: number, questionIndex: number) => {
          const question = questions[questionIndex];
          if (question && Array.isArray(question.options) && question.options[answerIndex]) {
            const selectedOption = question.options[answerIndex] as { text: string; points: number };
            totalEducationPoints += selectedOption.points || 0;
          }
        });

        // Determine education kindness level based on total points
        if (totalEducationPoints >= 85) {
          result = "Education Champion";
        } else if (totalEducationPoints >= 65) {
          result = "Learning Helper";
        } else if (totalEducationPoints >= 45) {
          result = "Study Buddy";
        } else {
          result = "Getting Started";
        }

        scores = { "Education Kindness Points": totalEducationPoints };
        pointsEarned = quiz.pointsAwarded;

      } else if (quiz.name === "Health Kindness Quiz") {
        // Points-based scoring for Health Quiz
        let totalHealthPoints = 0;
        
        answers.forEach((answerIndex: number, questionIndex: number) => {
          const question = questions[questionIndex];
          if (question && Array.isArray(question.options) && question.options[answerIndex]) {
            const selectedOption = question.options[answerIndex] as { text: string; points: number };
            totalHealthPoints += selectedOption.points || 0;
          }
        });

        // Determine health kindness level based on total points
        if (totalHealthPoints >= 85) {
          result = "Health Champion";
        } else if (totalHealthPoints >= 65) {
          result = "Wellness Helper";
        } else if (totalHealthPoints >= 45) {
          result = "Care Supporter";
        } else {
          result = "Getting Started";
        }

        scores = { "Health Kindness Points": totalHealthPoints };
        pointsEarned = quiz.pointsAwarded;

      } else if (quiz.name === "Helping People Kindness Quiz") {
        // Points-based scoring for Helping People Quiz
        let totalHelpingPoints = 0;
        
        answers.forEach((answerIndex: number, questionIndex: number) => {
          const question = questions[questionIndex];
          if (question && Array.isArray(question.options) && question.options[answerIndex]) {
            const selectedOption = question.options[answerIndex] as { text: string; points: number };
            totalHelpingPoints += selectedOption.points || 0;
          }
        });

        // Determine helping people kindness level based on total points
        if (totalHelpingPoints >= 85) {
          result = "People Helper Champion";
        } else if (totalHelpingPoints >= 65) {
          result = "Community Helper";
        } else if (totalHelpingPoints >= 45) {
          result = "Kind Supporter";
        } else {
          result = "Getting Started";
        }

        scores = { "Helping People Kindness Points": totalHelpingPoints };
        pointsEarned = quiz.pointsAwarded;

      } else {
        // Service type scoring for Community Service Match Quiz
        const serviceTypes = quiz.serviceTypes as string[];
        serviceTypes.forEach((type: string) => {
          scores[type] = 0;
        });

        answers.forEach((answerIndex: number, questionIndex: number) => {
          const question = questions[questionIndex];
          if (question && Array.isArray(question.options) && question.options[answerIndex]) {
            const selectedOption = question.options[answerIndex] as { text: string; serviceType: string };
            scores[selectedOption.serviceType] = (scores[selectedOption.serviceType] || 0) + 1;
          }
        });

        // Find winner(s)
        const maxScore = Math.max(...Object.values(scores));
        const winners = Object.keys(scores).filter(type => scores[type] === maxScore);
        result = winners.length === 1 ? winners[0] : winners.join(", ");
      }

      // Submit result (only if user is logged in)
      let quizResult = null;
      if (userId) {
        try {
          quizResult = await storage.submitQuizResult({
            userId,
            quizId: req.params.id,
            answers,
            scores,
            result,
            pointsEarned,
          });
          console.log(`Quiz completed: User ${userId} earned ${pointsEarned} points from quiz ${req.params.id}`);
        } catch (error) {
          console.error(`Failed to save quiz result for user ${userId}:`, error);
          // Still return success but mention the issue
        }
      } else {
        console.log(`Quiz completed without authentication - no points awarded`);
      }

      const message = userId 
        ? `Congratulations! You earned ${pointsEarned} kindness points!`
        : `Congratulations! Your result: ${result}. Sign up to earn kindness points!`;

      res.json({ 
        result: quizResult || { result, scores, pointsEarned },
        message,
        pointsAwarded: userId ? pointsEarned : 0
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to submit quiz" });
    }
  });

  app.get("/api/users/:userId/quiz-results", async (req, res) => {
    try {
      const results = await storage.getUserQuizResults(req.params.userId);
      res.json({ results });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch quiz results" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
