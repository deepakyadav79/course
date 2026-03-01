import { motion } from "framer-motion";
import { BookOpen, Clock, Target, Trophy, Trash2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Course } from "@/types/course";

interface MyCoursesListProps {
  courses: Course[];
  onSelectCourse: (course: Course) => void;
  onDeleteCourse?: (courseId: string) => void;
  isLoading?: boolean;
}

export function MyCoursesList({ courses, onSelectCourse, onDeleteCourse, isLoading }: MyCoursesListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading your courses...</span>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
          <BookOpen className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No courses yet</h3>
        <p className="text-muted-foreground mb-6">
          Generate your first course to get started!
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold">My Courses</h2>
          <p className="text-muted-foreground mt-1">
            {courses.length} {courses.length === 1 ? "course" : "courses"} saved
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course, index) => {
          const completedModules = course.modules.filter((m) => m.completed).length;
          const progressPercentage = (completedModules / course.modules.length) * 100;

          return (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                variant="interactive"
                className="h-full flex flex-col cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => onSelectCourse(course)}
              >
                <CardContent className="p-6 flex flex-col flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <Badge variant="secondary" className="mb-2">
                      {(course.difficulty || 'beginner').charAt(0).toUpperCase() + (course.difficulty || 'beginner').slice(1)}
                    </Badge>
                    {onDeleteCourse && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Delete "${course.title}"?`)) {
                            onDeleteCourse(course.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold mb-2 line-clamp-2">{course.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
                    {course.description || course.overview}
                  </p>

                  <div className="space-y-3 mt-auto">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{Math.round(progressPercentage)}%</span>
                      </div>
                      <Progress value={progressPercentage} variant="primary" className="h-2" />
                    </div>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t">
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        {course.modules.length} modules
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {course.estimatedDuration}
                      </span>
                      <span className="flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" />
                        {completedModules}/{course.modules.length}
                      </span>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      Created {new Date(course.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

