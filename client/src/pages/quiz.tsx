import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useParams, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, CheckCircle, Trophy } from "lucide-react";

interface QuizQuestion {
  id: string;
  questionNumber: number;
  questionText: string;
  options: { text: string; serviceType: string }[];
}

interface Quiz {
  id: string;
  name: string;
  description: string;
  icon: string;
  totalQuestions: number;
  pointsAwarded: number;
  serviceTypes: string[];
}

export function QuizPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [result, setResult] = useState<any>(null);

  // Get current user from localStorage (optional for quiz)
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  const { data: quizData, isLoading: quizLoading } = useQuery({
    queryKey: ["/api/quizzes", id],
    enabled: !!id,
  });

  const { data: userResults } = useQuery({
    queryKey: ["/api/users", currentUser?.id, "quiz-results"],
    enabled: !!currentUser?.id,
  });

  const submitQuizMutation = useMutation({
    mutationFn: async (answers: number[]) => {
      const response = await apiRequest("POST", `/api/quizzes/${id}/submit`, {
        userId: currentUser?.id || null, // Allow null userId for unauthenticated users
        answers,
      });
      return await response.json();
    },
    onSuccess: (data: any) => {
      setResult(data.result);
      setIsCompleted(true);
      toast({
        title: "Quiz Completed!",
        description: data.message,
      });
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id, "quiz-results"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit quiz",
        variant: "destructive",
      });
    },
  });

  if (quizLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!quizData || !(quizData as any)?.quiz || !(quizData as any)?.questions) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Quiz not found</h1>
          <Button onClick={() => setLocation("/dashboard")} data-testid="button-back-dashboard">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const quiz: Quiz = (quizData as any).quiz;
  const questions: QuizQuestion[] = (quizData as any).questions;

  // Check if user has already taken this quiz (only if logged in)
  const hasAlreadyTaken = currentUser && (userResults as any)?.results?.some((r: any) => r.quizId === id);

  if (hasAlreadyTaken && !isCompleted) {
    const userResult = (userResults as any).results.find((r: any) => r.quizId === id);
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-500" />
              Quiz Already Completed
            </CardTitle>
            <CardDescription>{quiz.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-2">Your Result:</h3>
              <p className="text-green-700">{userResult?.result}</p>
              <div className="flex items-center gap-2 mt-2">
                <Trophy className="w-4 h-4 text-yellow-500" />
                <span className="font-medium">{userResult?.pointsEarned} kindness points earned</span>
              </div>
            </div>
            <Button onClick={() => setLocation("/dashboard")} data-testid="button-back-dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isCompleted && result) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-500" />
              Quiz Completed!
            </CardTitle>
            <CardDescription>{quiz.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-2">Your Community Service Match:</h3>
              <p className="text-green-700 text-lg font-medium">{result.result}</p>
              <div className="flex items-center gap-2 mt-2">
                <Trophy className="w-4 h-4 text-yellow-500" />
                <span className="font-medium">{result.pointsEarned} kindness points earned!</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Button onClick={() => setLocation("/dashboard")} data-testid="button-back-dashboard">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
              <Button onClick={() => setLocation("/quests")} variant="outline" data-testid="button-view-quests">
                View Quests
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);

    // Auto advance to next question after a short delay
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      }
    }, 500);
  };

  const handleSubmitQuiz = () => {
    if (answers.length === questions.length) {
      submitQuizMutation.mutate(answers);
    }
  };

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const isLastQuestion = currentQuestion === questions.length - 1;
  const allQuestionsAnswered = answers.length === questions.length;

  return (
    <div className="container mx-auto p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <Button 
              variant="ghost" 
              onClick={() => setLocation("/dashboard")}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Badge variant="secondary" data-testid="text-question-progress">
              {currentQuestion + 1} of {questions.length}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-quiz-title">
            {quiz.name}
          </h1>
          <Progress value={progress} className="w-full" data-testid="progress-quiz" />
        </div>

        {/* Question */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg" data-testid="text-question-title">
              Question {currentQ.questionNumber}
            </CardTitle>
            <CardDescription className="text-base" data-testid="text-question-text">
              {currentQ.questionText}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentQ.options.map((option, index) => (
              <Button
                key={index}
                variant={answers[currentQuestion] === index ? "default" : "outline"}
                className="w-full text-left h-auto py-4 px-4 justify-start"
                onClick={() => handleAnswerSelect(index)}
                data-testid={`button-option-${index}`}
              >
                <span className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center mr-3 flex-shrink-0">
                  {index + 1}
                </span>
                {option.text}
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            data-testid="button-previous-question"
          >
            Previous
          </Button>

          {isLastQuestion && allQuestionsAnswered ? (
            <Button
              onClick={handleSubmitQuiz}
              disabled={submitQuizMutation.isPending}
              data-testid="button-submit-quiz"
            >
              {submitQuizMutation.isPending ? "Submitting..." : "Complete Quiz"}
            </Button>
          ) : (
            <Button
              onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
              disabled={currentQuestion >= questions.length - 1}
              data-testid="button-next-question"
            >
              Next
            </Button>
          )}
        </div>

        {/* Quiz Results Modal/Section */}
        {isCompleted && result && (
          <Card className="mt-6 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <Trophy className="w-6 h-6" />
                Quiz Complete!
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-green-800 mb-2">
                  Your Result: {result.result}
                </h3>
                {result.scores && quiz.name === "How Kind You Are Quiz" && (
                  <p className="text-lg text-green-700">
                    You scored {result.scores["Kindness Points"]} kindness points!
                  </p>
                )}
                {result.scores && quiz.name === "Animal Kindness Quiz" && (
                  <p className="text-lg text-green-700">
                    You scored {result.scores["Animal Kindness Points"]} animal kindness points!
                  </p>
                )}
                {result.scores && quiz.name === "Environment Kindness Quiz" && (
                  <p className="text-lg text-green-700">
                    You scored {result.scores["Environment Kindness Points"]} environment kindness points!
                  </p>
                )}
                {result.scores && quiz.name === "Education Kindness Quiz" && (
                  <p className="text-lg text-green-700">
                    You scored {result.scores["Education Kindness Points"]} education kindness points!
                  </p>
                )}
                {result.scores && quiz.name === "Health Kindness Quiz" && (
                  <p className="text-lg text-green-700">
                    You scored {result.scores["Health Kindness Points"]} health kindness points!
                  </p>
                )}
                {result.scores && quiz.name === "Helping People Kindness Quiz" && (
                  <p className="text-lg text-green-700">
                    You scored {result.scores["Helping People Kindness Points"]} helping people kindness points!
                  </p>
                )}
                {!currentUser && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-800 font-medium">
                      Sign up to save your results and earn kindness points!
                    </p>
                    <Button 
                      className="mt-2" 
                      onClick={() => setLocation("/dashboard")}
                    >
                      Create Account
                    </Button>
                  </div>
                )}
              </div>
              
              <div className="text-center space-y-3">
                <Button onClick={() => setLocation("/dashboard")} className="mr-2">
                  Back to Dashboard
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setCurrentQuestion(0);
                    setAnswers([]);
                    setIsCompleted(false);
                    setResult(null);
                  }}
                >
                  Take Another Quiz
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}