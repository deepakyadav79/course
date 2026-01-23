import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Target,
  Youtube,
  ClipboardList,
  GraduationCap,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Lightbulb,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QuizComponent } from "./QuizComponent";
import type { Module, QuizResult } from "@/types/course";

interface ModuleViewProps {
  module: Module;
  onBack: () => void;
  onComplete: (result: QuizResult) => void;
}

export function ModuleView({ module, onBack, onComplete }: ModuleViewProps) {
  const [activeTab, setActiveTab] = useState("learn");
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-display font-bold">{module.title}</h1>
            <Badge variant={module.difficulty}>{module.difficulty}</Badge>
            {module.completed && (
              <Badge variant="success">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Completed
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {module.estimatedTime}
            </span>
            <span className="flex items-center gap-1">
              <ClipboardList className="w-4 h-4" />
              {module.assignments.length} Assignments
            </span>
            <span className="flex items-center gap-1">
              <GraduationCap className="w-4 h-4" />
              {module.quiz.length} Quiz Questions
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {showQuiz ? (
          <QuizComponent
            key="quiz"
            module={module}
            onComplete={(result) => {
              onComplete(result);
              setShowQuiz(false);
            }}
            onBack={() => setShowQuiz(false)}
          />
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Module Description */}
            <Card>
              <CardContent className="p-6">
                <p className="text-muted-foreground">{module.description}</p>
              </CardContent>
            </Card>

            {/* Learning Objectives */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Target className="w-5 h-5 text-primary" />
                  Learning Objectives
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {module.objectives.map((objective, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-3"
                    >
                      <ChevronRight className="w-4 h-4 text-primary mt-1 shrink-0" />
                      <span className="text-sm">{objective}</span>
                    </motion.li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Tabs for Resources & Assignments */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="learn" className="flex items-center gap-2">
                  <Youtube className="w-4 h-4" />
                  Learning Resources
                </TabsTrigger>
                <TabsTrigger value="practice" className="flex items-center gap-2">
                  <ClipboardList className="w-4 h-4" />
                  Assignments
                </TabsTrigger>
              </TabsList>

              <TabsContent value="learn" className="space-y-4">
                {module.resources.length === 0 ? (
                  <Card>
                    <CardContent className="p-6 text-center text-muted-foreground">
                      <Youtube className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No learning resources available for this module.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    {/* Show YouTube videos first with prominent display */}
                    {module.resources.filter(r => r.url).length > 0 && (
                      <div className="mb-6">
                        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                          <Youtube className="w-4 h-4 text-destructive" />
                          YouTube Videos
                        </h4>
                        <div className="grid gap-4 md:grid-cols-2">
                          {module.resources
                            .filter(r => r.url)
                            .map((resource, index) => (
                              <motion.div
                                key={`video-${index}`}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                              >
                                <Card 
                                  variant="interactive" 
                                  className="group cursor-pointer h-full hover:shadow-lg transition-all"
                                  onClick={() => resource.url && window.open(resource.url, '_blank')}
                                >
                                  <CardContent className="p-0">
                                    {resource.thumbnail ? (
                                      <div className="relative">
                                        <img 
                                          src={resource.thumbnail} 
                                          alt={resource.title}
                                          className="w-full h-40 object-cover rounded-t-lg"
                                        />
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                          <div className="w-16 h-16 rounded-full bg-destructive/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Youtube className="w-8 h-8 text-white" />
                                          </div>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="w-full h-40 bg-gradient-to-br from-destructive/20 to-destructive/10 flex items-center justify-center rounded-t-lg">
                                        <Youtube className="w-12 h-12 text-destructive opacity-50" />
                                      </div>
                                    )}
                                    <div className="p-4">
                                      <h3 className="font-medium mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                                        {resource.title}
                                      </h3>
                                      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                                        {resource.explanation}
                                      </p>
                                      <div className="flex items-center gap-2 text-xs text-destructive font-medium">
                                        <Youtube className="w-4 h-4" />
                                        <span>Watch on YouTube</span>
                                        <ExternalLink className="w-3 h-3 ml-auto" />
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              </motion.div>
                            ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Show other resources (non-video) */}
                    {module.resources.filter(r => !r.url).length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold mb-3">Additional Resources</h4>
                        <div className="space-y-3">
                          {module.resources
                            .filter(r => !r.url)
                            .map((resource, index) => (
                              <motion.div
                                key={`resource-${index}`}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                              >
                                <Card variant="interactive" className="group">
                                  <CardContent className="p-4">
                                    <div className="flex items-start gap-3">
                                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                        <BookOpen className="w-5 h-5 text-primary" />
                                      </div>
                                      <div className="flex-1">
                                        <h3 className="font-medium mb-1">{resource.title}</h3>
                                        <p className="text-sm text-muted-foreground line-clamp-2">
                                          {resource.explanation}
                                        </p>
                                        {resource.keywords && resource.keywords.length > 0 && (
                                          <div className="flex flex-wrap gap-1 mt-2">
                                            {resource.keywords.slice(0, 3).map((keyword, kidx) => (
                                              <Badge key={kidx} variant="secondary" className="text-xs">
                                                {keyword}
                                              </Badge>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              </motion.div>
                            ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </TabsContent>

              <TabsContent value="practice" className="space-y-4">
                {module.assignments.map((assignment, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                              <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
                                {index + 1}
                              </span>
                              {assignment.title}
                            </CardTitle>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground">{assignment.description}</p>

                        <div className="p-4 rounded-lg bg-muted/50">
                          <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                            <Target className="w-4 h-4 text-primary" />
                            Expected Output
                          </h4>
                          <p className="text-sm text-muted-foreground">{assignment.expectedOutput}</p>
                        </div>

                        {assignment.bonusTask && (
                          <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
                            <h4 className="text-sm font-medium mb-2 flex items-center gap-2 text-warning">
                              <Lightbulb className="w-4 h-4" />
                              Bonus Challenge
                            </h4>
                            <p className="text-sm text-muted-foreground">{assignment.bonusTask}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </TabsContent>
            </Tabs>

            {/* Take Quiz Button */}
            <div className="pt-4">
              <Button
                variant="hero"
                size="xl"
                className="w-full"
                onClick={() => setShowQuiz(true)}
              >
                <GraduationCap className="w-5 h-5" />
                Take Module Quiz
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
