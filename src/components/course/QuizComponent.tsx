import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Trophy,
  AlertCircle,
  Lightbulb,
  TrendingUp,
  TrendingDown,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { Module, QuizQuestion, QuizResult } from "@/types/course";

interface QuizComponentProps {
  module: Module;
  onComplete: (result: QuizResult) => void;
  onBack: () => void;
}

export function QuizComponent({ module, onComplete, onBack }: QuizComponentProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResult, setShowResult] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const question = module.quiz[currentQuestion];
  const progress = ((currentQuestion + 1) / module.quiz.length) * 100;
  const selectedAnswer = answers[question.id];
  const isAnswered = selectedAnswer !== undefined;
  const isCorrect = selectedAnswer === question.correctAnswer;

  const handleSelectAnswer = (answerIndex: number) => {
    if (isAnswered) return;
    setAnswers({ ...answers, [question.id]: answerIndex });
    setShowExplanation(true);
  };

  const handleNext = () => {
    if (currentQuestion < module.quiz.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setShowExplanation(false);
    } else {
      calculateResults();
    }
  };

  const calculateResults = () => {
    const correct = module.quiz.filter((q) => answers[q.id] === q.correctAnswer).length;
    const accuracy = (correct / module.quiz.length) * 100;

    const result: QuizResult = {
      moduleId: module.id,
      score: correct,
      totalQuestions: module.quiz.length,
      accuracy,
      strengths: accuracy >= 70 ? ["Good understanding of core concepts"] : [],
      weaknesses: accuracy < 70 ? ["Need more practice on fundamentals"] : [],
      conceptGaps: module.quiz
        .filter((q) => answers[q.id] !== q.correctAnswer)
        .map((q) => q.question.substring(0, 50) + "..."),
      suggestions:
        accuracy >= 80
          ? ["You're ready for advanced content!", "Try the bonus challenges"]
          : accuracy >= 50
          ? ["Review the learning resources", "Practice with assignments"]
          : ["Start with basic concepts", "Watch tutorial videos again"],
      adaptiveRecommendation: accuracy >= 80 ? "increase" : accuracy >= 50 ? "maintain" : "simplify",
    };

    setShowResult(true);
    onComplete(result);
  };

  if (showResult) {
    const correct = module.quiz.filter((q) => answers[q.id] === q.correctAnswer).length;
    const accuracy = (correct / module.quiz.length) * 100;
    const recommendation = accuracy >= 80 ? "increase" : accuracy >= 50 ? "maintain" : "simplify";

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-6"
      >
        <Card variant="elevated" className="overflow-hidden">
          <div
            className={`p-6 text-center ${
              accuracy >= 80
                ? "bg-gradient-to-br from-success/10 to-success/5"
                : accuracy >= 50
                ? "bg-gradient-to-br from-warning/10 to-warning/5"
                : "bg-gradient-to-br from-destructive/10 to-destructive/5"
            }`}
          >
            <div
              className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 ${
                accuracy >= 80
                  ? "bg-success/20 text-success"
                  : accuracy >= 50
                  ? "bg-warning/20 text-warning"
                  : "bg-destructive/20 text-destructive"
              }`}
            >
              <Trophy className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-display font-bold mb-2">Quiz Complete!</h2>
            <p className="text-4xl font-bold gradient-text mb-2">{Math.round(accuracy)}%</p>
            <p className="text-muted-foreground">
              {correct} of {module.quiz.length} questions correct
            </p>
          </div>

          <CardContent className="p-6 space-y-6">
            {/* Adaptive Recommendation */}
            <div
              className={`p-4 rounded-lg ${
                recommendation === "increase"
                  ? "bg-success/5 border border-success/20"
                  : recommendation === "maintain"
                  ? "bg-warning/5 border border-warning/20"
                  : "bg-info/5 border border-info/20"
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                {recommendation === "increase" ? (
                  <TrendingUp className="w-5 h-5 text-success" />
                ) : recommendation === "maintain" ? (
                  <Target className="w-5 h-5 text-warning" />
                ) : (
                  <Lightbulb className="w-5 h-5 text-info" />
                )}
                <h3 className="font-semibold">
                  {recommendation === "increase"
                    ? "Ready for Advanced Content!"
                    : recommendation === "maintain"
                    ? "Keep Practicing!"
                    : "Let's Strengthen Fundamentals"}
                </h3>
              </div>
              <p className="text-sm text-muted-foreground">
                {recommendation === "increase"
                  ? "Great job! You've mastered this module. We'll introduce more challenging concepts next."
                  : recommendation === "maintain"
                  ? "You're making progress! Review the areas where you struggled and try again."
                  : "Don't worry! Everyone learns at their own pace. Let's go through the basics together."}
              </p>
            </div>

            {/* Suggestions */}
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-primary" />
                Personalized Suggestions
              </h3>
              <ul className="space-y-2">
                {(accuracy >= 80
                  ? ["Try advanced challenges", "Help others in the community", "Move to next module"]
                  : accuracy >= 50
                  ? ["Review learning resources", "Practice with assignments", "Retake the quiz"]
                  : ["Watch tutorials again", "Start with simpler exercises", "Ask for help"]
                ).map((suggestion, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-success" />
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>

            <Button variant="hero" size="lg" className="w-full" onClick={onBack}>
              Back to Module
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Progress Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              Question {currentQuestion + 1} of {module.quiz.length}
            </span>
            <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} variant="primary" />
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
        >
          <Card variant="quiz">
            <CardHeader>
              <Badge variant={question.type === "mcq" ? "default" : question.type === "true-false" ? "secondary" : "info"}>
                {question.type === "mcq"
                  ? "Multiple Choice"
                  : question.type === "true-false"
                  ? "True/False"
                  : "Scenario Based"}
              </Badge>
              <CardTitle className="text-xl mt-4">{question.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {question.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isThisCorrect = index === question.correctAnswer;
                const showCorrectness = isAnswered;

                return (
                  <motion.button
                    key={index}
                    whileHover={!isAnswered ? { scale: 1.01 } : {}}
                    whileTap={!isAnswered ? { scale: 0.99 } : {}}
                    onClick={() => handleSelectAnswer(index)}
                    disabled={isAnswered}
                    className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                      showCorrectness
                        ? isThisCorrect
                          ? "border-success bg-success/5"
                          : isSelected
                          ? "border-destructive bg-destructive/5"
                          : "border-border bg-muted/50"
                        : isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50 hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                          showCorrectness
                            ? isThisCorrect
                              ? "bg-success text-success-foreground"
                              : isSelected
                              ? "bg-destructive text-destructive-foreground"
                              : "bg-muted"
                            : isSelected
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        }`}
                      >
                        {showCorrectness ? (
                          isThisCorrect ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : isSelected ? (
                            <XCircle className="w-4 h-4" />
                          ) : (
                            String.fromCharCode(65 + index)
                          )
                        ) : (
                          String.fromCharCode(65 + index)
                        )}
                      </span>
                      <span className="flex-1">{option}</span>
                    </div>
                  </motion.button>
                );
              })}
            </CardContent>
          </Card>

          {/* Explanation */}
          <AnimatePresence>
            {showExplanation && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <Card
                  className={`mt-4 border-2 ${
                    isCorrect ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                      )}
                      <div>
                        <h4 className={`font-medium mb-1 ${isCorrect ? "text-success" : "text-destructive"}`}>
                          {isCorrect ? "Correct!" : "Not quite right"}
                        </h4>
                        <p className="text-sm text-muted-foreground">{question.explanation}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      {isAnswered && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Button variant="hero" size="lg" className="w-full" onClick={handleNext}>
            {currentQuestion < module.quiz.length - 1 ? (
              <>
                Next Question
                <ArrowRight className="w-5 h-5" />
              </>
            ) : (
              <>
                See Results
                <Trophy className="w-5 h-5" />
              </>
            )}
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
