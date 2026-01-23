const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema(
  {
    title: String,
    url: String,
    videoId: String,
    thumbnail: String,
    explanation: String,
    keywords: [String],
  },
  { _id: false }
);

const AssignmentSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    expectedOutput: String,
    bonusTask: String,
  },
  { _id: false }
);

const QuizQuestionSchema = new mongoose.Schema(
  {
    id: String,
    type: {
      type: String,
      enum: ['mcq', 'true-false', 'scenario'],
      default: 'mcq',
    },
    question: String,
    options: [String],
    correctAnswer: Number,
    explanation: String,
  },
  { _id: false }
);

const ModuleSchema = new mongoose.Schema(
  {
    id: String,
    title: String,
    description: String,
    objectives: [String],
    estimatedTime: String,
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
    resources: [ResourceSchema],
    assignments: [AssignmentSchema],
    quiz: [QuizQuestionSchema],
    completed: { type: Boolean, default: false },
    quizScore: Number,
  },
  { _id: false }
);

const CourseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    title: { type: String, required: true },
    description: String,
    overview: String,
    learningOutcomes: [String],
    prerequisites: [String],
    estimatedDuration: String,
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    modules: [ModuleSchema],
    progress: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

CourseSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret.id || ret._id?.toString();
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('Course', CourseSchema);
