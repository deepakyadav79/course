import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { CourseGeneratorForm } from "@/components/course/CourseGeneratorForm";
import { CourseOverview } from "@/components/course/CourseOverview";
import { ModuleView } from "@/components/course/ModuleView";
import { AIMentorChat } from "@/components/course/AIMentorChat";
import { useAuth } from "@/contexts/AuthContext";
import type { Course, CourseInput, QuizResult } from "@/types/course";
import { generateCourse } from "@/lib/api";
import { BookOpen, Sparkles, Brain, Trophy, ArrowLeft, LogIn, LogOut, User, Library, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { MyCoursesList } from "@/components/course/MyCoursesList";
import { getUserCourses, deleteCourse } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type ViewState = "generator" | "overview" | "module" | "myCourses";

const Index = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<ViewState>("generator");
  const [course, setCourse] = useState<Course | null>(null);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);

  const handleGenerate = async (input: CourseInput) => {
    if (!isAuthenticated) {
      setSaveError("Please sign in to generate courses");
      navigate("/auth");
      return;
    }

    setIsGenerating(true);
    setSaveError(null);
    
    try {
      // Backend calls OpenRouter API to generate course based on user input
      // The backend automatically saves the course to MongoDB
      const generatedAndSaved = await generateCourse(input);
      
      // Verify the course was saved (has an ID)
      if (!generatedAndSaved.id) {
        throw new Error('Course was generated but not saved properly');
      }
      
      console.log('✅ Course generated and saved:', generatedAndSaved.id);
      
      // Show success notification
      toast.success("Course Generated!", {
        description: `"${generatedAndSaved.title}" has been saved to your courses.`,
        icon: <CheckCircle2 className="w-5 h-5" />,
      });
      
      setCourse(generatedAndSaved);
      setView("overview");
      
      // Immediately refresh the courses list to show the new course
      if (isAuthenticated) {
        // Small delay to ensure backend has fully saved
        setTimeout(() => {
          loadMyCourses().catch(err => {
            console.error('Failed to refresh courses list:', err);
          });
        }, 500);
      }
    } catch (err: any) {
      console.error('Course generation error:', err);
      const errorMessage = err?.message || 'Failed to generate course. Please check your API keys and try again.';
      setSaveError(errorMessage);
      // Don't set course - let user retry
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLogout = () => {
    logout();
    setCourse(null);
    setMyCourses([]);
    setView("generator");
  };

  const loadMyCourses = async () => {
    if (!isAuthenticated) return;
    
    setIsLoadingCourses(true);
    try {
      const courses = await getUserCourses();
      setMyCourses(courses);
      setView("myCourses");
    } catch (err: any) {
      console.error("Failed to load courses:", err);
      setSaveError(err.message || "Failed to load your courses");
    } finally {
      setIsLoadingCourses(false);
    }
  };

  const handleSelectSavedCourse = (selectedCourse: Course) => {
    setCourse(selectedCourse);
    setView("overview");
  };

  const handleDeleteCourse = async (courseId: string) => {
    try {
      await deleteCourse(courseId);
      setMyCourses(myCourses.filter(c => c.id !== courseId));
      if (course?.id === courseId) {
        setCourse(null);
        setView("generator");
      }
    } catch (err: any) {
      console.error("Failed to delete course:", err);
      setSaveError(err.message || "Failed to delete course");
    }
  };

  const handleSelectModule = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setView("module");
  };

  const handleModuleComplete = (result: QuizResult) => {
    if (!course) return;
    
    setCourse({
      ...course,
      modules: course.modules.map((m) =>
        m.id === result.moduleId
          ? { ...m, completed: true, quizScore: result.accuracy }
          : m
      ),
      progress: ((course.modules.filter((m) => m.completed).length + 1) / course.modules.length) * 100,
    });
  };

  const selectedModule = course?.modules.find((m) => m.id === selectedModuleId);

  // Load courses when viewing My Courses
  useEffect(() => {
    if (view === "myCourses" && isAuthenticated && myCourses.length === 0 && !isLoadingCourses) {
      loadMyCourses();
    }
  }, [view, isAuthenticated]);

  // Refresh courses list after generating a new course
  useEffect(() => {
    if (course && isAuthenticated) {
      loadMyCourses().catch(console.error);
    }
  }, [course?.id]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            {view !== "generator" && view !== "myCourses" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  if (view === "module") {
                    setView("overview");
                  } else if (view === "overview") {
                    setView("generator");
                  }
                }}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            )}
            {view === "myCourses" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setView("generator")}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            )}
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-[hsl(280,75%,55%)] flex items-center justify-center">
                <Brain className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-lg">CourseAI</span>
            </div>
            {isAuthenticated && view === "generator" && (
              <Button
                variant="ghost"
                onClick={loadMyCourses}
                className="ml-4"
              >
                <Library className="w-4 h-4 mr-2" />
                My Courses
              </Button>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {course && (
              <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  {course.modules.length} Modules
                </span>
                <span className="flex items-center gap-1">
                  <Trophy className="w-4 h-4" />
                  {Math.round(course.progress)}% Complete
                </span>
              </div>
            )}
            
            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {user.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline">{user.username}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span>{user.username}</span>
                      <span className="text-xs text-muted-foreground font-normal">{user.email}</span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="ghost" onClick={() => navigate("/auth")}>
                <LogIn className="w-4 h-4 mr-2" />
                Sign In
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container py-8 max-w-4xl">
        <AnimatePresence mode="wait">
          {view === "generator" && (
            <motion.div
              key="generator"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Hero Section */}
              <div className="text-center mb-12">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.1 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 text-primary text-sm font-medium mb-6"
                >
                  <Sparkles className="w-4 h-4" />
                  AI-Powered Learning Platform
                </motion.div>
                
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl md:text-5xl font-display font-bold mb-4"
                >
                  Learn Anything with
                  <span className="gradient-text block">Your Personal AI Tutor</span>
                </motion.h1>
                
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8"
                >
                  Generate personalized courses with adaptive learning, interactive quizzes, 
                  and an AI mentor that adapts to your pace.
                </motion.p>

                {/* Feature Pills */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="flex flex-wrap justify-center gap-3 mb-12"
                >
                  {[
                    { icon: Brain, label: "Adaptive Learning" },
                    { icon: BookOpen, label: "Custom Courses" },
                    { icon: Trophy, label: "Progress Tracking" },
                    { icon: Sparkles, label: "AI Mentor" },
                  ].map((feature, index) => (
                    <div
                      key={feature.label}
                      className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border shadow-sm"
                    >
                      <feature.icon className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium">{feature.label}</span>
                    </div>
                  ))}
                </motion.div>
              </div>

              <CourseGeneratorForm onGenerate={handleGenerate} isGenerating={isGenerating} />
            </motion.div>
          )}

          {view === "overview" && course && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <CourseOverview course={course} onSelectModule={handleSelectModule} />
            </motion.div>
          )}

          {view === "module" && selectedModule && (
            <motion.div
              key="module"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <ModuleView
                module={selectedModule}
                onBack={() => setView("overview")}
                onComplete={handleModuleComplete}
              />
            </motion.div>
          )}

          {view === "myCourses" && (
            <motion.div
              key="myCourses"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <MyCoursesList
                courses={myCourses}
                onSelectCourse={handleSelectSavedCourse}
                onDeleteCourse={handleDeleteCourse}
                isLoading={isLoadingCourses}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {saveError && (
        <div className="container pb-6 max-w-4xl">
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive-foreground">
            <strong>Generation Failed:</strong> {saveError}
            <div className="mt-2 text-xs opacity-80">
              Please check that your backend is running and OpenRouter API key is configured in server/.env
            </div>
          </div>
        </div>
      )}

      {/* AI Mentor Chat */}
      {course && <AIMentorChat />}
    </div>
  );
};

export default Index;
