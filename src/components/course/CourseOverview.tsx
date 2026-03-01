import { motion } from "framer-motion";
import { BookOpen, Clock, Target, CheckCircle2, ArrowRight, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Course } from "@/types/course";

interface CourseOverviewProps {
  course: Course;
  onSelectModule: (moduleId: string) => void;
}

export function CourseOverview({ course, onSelectModule }: CourseOverviewProps) {
  const completedModules = course.modules.filter((m) => m.completed).length;
  const progressPercentage = (completedModules / course.modules.length) * 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-[hsl(260,75%,50%)] to-[hsl(280,75%,55%)] p-8 text-primary-foreground shadow-xl">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30"></div>
        <div className="relative">
          <Badge variant="secondary" className="mb-4 bg-white/20 text-white border-white/30">
            {(course.difficulty || 'beginner').charAt(0).toUpperCase() + (course.difficulty || 'beginner').slice(1)} Level
          </Badge>
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-3">{course.title}</h1>
          <p className="text-primary-foreground/80 max-w-2xl mb-6">{course.description}</p>

          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {course.estimatedDuration}
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              {course.modules.length} Modules
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              {completedModules} Completed
            </div>
          </div>
        </div>
      </div>

      {/* Progress Card */}
      <Card variant="elevated">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold font-display">Your Progress</h3>
              <p className="text-sm text-muted-foreground">
                {completedModules} of {course.modules.length} modules completed
              </p>
            </div>
            <span className="text-2xl font-bold gradient-text">{Math.round(progressPercentage)}%</span>
          </div>
          <Progress value={progressPercentage} variant="primary" className="h-3" />
        </CardContent>
      </Card>

      {/* Learning Outcomes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            What You'll Learn
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid md:grid-cols-2 gap-3">
            {course.learningOutcomes.map((outcome, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-success mt-0.5 shrink-0" />
                <span className="text-sm">{outcome}</span>
              </motion.li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Modules List */}
      <div className="space-y-4">
        <h2 className="text-xl font-display font-semibold">Course Modules</h2>
        <div className="space-y-3">
          {course.modules.map((module, index) => (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                variant="module"
                className={`cursor-pointer ${module.completed ? "border-l-success" : ""}`}
                onClick={() => onSelectModule(module.id)}
              >
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-semibold ${module.completed
                            ? "bg-success/10 text-success"
                            : "bg-primary/10 text-primary"
                          }`}
                      >
                        {module.completed ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
                      </div>
                      <div>
                        <h3 className="font-medium">{module.title}</h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {module.estimatedTime}
                          </span>
                          <Badge variant={module.difficulty}>{module.difficulty}</Badge>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
