import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, BookOpen, Target, Clock, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CourseInput } from "@/types/course";

interface CourseGeneratorFormProps {
  onGenerate: (input: CourseInput) => void;
  isGenerating: boolean;
}

export function CourseGeneratorForm({ onGenerate, isGenerating }: CourseGeneratorFormProps) {
  const [formData, setFormData] = useState<CourseInput>({
    topic: "",
    skillLevel: "beginner",
    duration: "4 weeks",
    language: "English",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.topic) {
      onGenerate(formData);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card variant="elevated" className="max-w-2xl mx-auto">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-[hsl(280,75%,55%)] flex items-center justify-center shadow-lg shadow-primary/30">
            <Sparkles className="w-8 h-8 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-display">Create Your Course</CardTitle>
          <CardDescription>
            Tell us what you want to learn and we'll generate a personalized course for you
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="topic" className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                Course Topic
              </Label>
              <Input
                id="topic"
                placeholder="e.g., Machine Learning Fundamentals, React Development..."
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                className="h-12"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="skillLevel" className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  Skill Level
                </Label>
                <Select
                  value={formData.skillLevel}
                  onValueChange={(value: 'beginner' | 'intermediate' | 'advanced') =>
                    setFormData({ ...formData, skillLevel: value })
                  }
                >
                  <SelectTrigger className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">🌱 Beginner</SelectItem>
                    <SelectItem value="intermediate">📈 Intermediate</SelectItem>
                    <SelectItem value="advanced">🚀 Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration" className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  Duration
                </Label>
                <Select
                  value={formData.duration}
                  onValueChange={(value) => setFormData({ ...formData, duration: value })}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1 week">1 Week</SelectItem>
                    <SelectItem value="2 weeks">2 Weeks</SelectItem>
                    <SelectItem value="4 weeks">4 Weeks</SelectItem>
                    <SelectItem value="8 weeks">8 Weeks</SelectItem>
                    <SelectItem value="12 weeks">12 Weeks</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language" className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-primary" />
                Language
              </Label>
              <Select
                value={formData.language}
                onValueChange={(value) => setFormData({ ...formData, language: value })}
              >
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="English">🇺🇸 English</SelectItem>
                  <SelectItem value="Spanish">🇪🇸 Spanish</SelectItem>
                  <SelectItem value="French">🇫🇷 French</SelectItem>
                  <SelectItem value="German">🇩🇪 German</SelectItem>
                  <SelectItem value="Portuguese">🇧🇷 Portuguese</SelectItem>
                  <SelectItem value="Chinese">🇨🇳 Chinese</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              variant="hero"
              size="xl"
              className="w-full"
              disabled={isGenerating || !formData.topic}
            >
              {isGenerating ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="w-5 h-5" />
                  </motion.div>
                  Generating Your Course...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Course
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
