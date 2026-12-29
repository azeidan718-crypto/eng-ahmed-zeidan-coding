import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export interface VideoScene {
  startSec: number;
  endSec: number;
  sceneType: "concept" | "diagram" | "code" | "summary";
  titleAr: string;
  subtitleAr: string;
  narrationAr: string;
  bulletPointsAr: string[];
  codeSnippet?: string;
  codeLang?: string;
  highlightLines?: number[];
  diagramType?:
    | "osi-layers"
    | "tcp-handshake"
    | "routing-table"
    | "firewall-vpn"
    | "sdn-cloud"
    | "neural-net"
    | "llm-pipeline"
    | "socket-flow"
    | "multi-lang-ai";
}

export interface CodeExercise {
  titleAr: string;
  language: string;
  starterCode: string;
  expectedOutput: string;
  aiExplanationAr: string;
}

export const tracks = pgTable("tracks", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull(),
  category: text("category").notNull(), // 'networking' | 'programming' | 'ai-languages'
  descriptionAr: text("description_ar").notNull(),
  icon: text("icon").notNull(),
  accentColor: text("accent_color").notNull(),
  orderIndex: integer("order_index").notNull().default(0),
});

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  trackId: integer("track_id")
    .notNull()
    .references(() => tracks.id, { onDelete: "cascade" }),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull(),
  subtitleAr: text("subtitle_ar").notNull(),
  descriptionAr: text("description_ar").notNull(),
  level: text("level").notNull(), // 'مبتدئ' | 'متوسط' | 'متقدم'
  language: text("language").notNull(),
  aiInstructorName: text("ai_instructor_name").notNull(),
  aiInstructorRole: text("ai_instructor_role").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  rating: text("rating").notNull().default("4.9"),
  enrolledCount: integer("enrolled_count").notNull().default(1200),
  isFeatured: boolean("is_featured").notNull().default(false),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  orderIndex: integer("order_index").notNull().default(0),
});

export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  orderIndex: integer("order_index").notNull(),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull(),
  durationSeconds: integer("duration_seconds").notNull(),
  aiSummaryAr: text("ai_summary_ar").notNull(),
  narrationScriptAr: text("narration_script_ar").notNull(),
  videoScenes: jsonb("video_scenes").$type<VideoScene[]>().notNull().default([]),
  codeExercise: jsonb("code_exercise").$type<CodeExercise | null>(),
});

export const quizzes = pgTable("quizzes", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id")
    .notNull()
    .references(() => lessons.id, { onDelete: "cascade" }),
  questionAr: text("question_ar").notNull(),
  optionsAr: jsonb("options_ar").$type<string[]>().notNull(),
  correctIndex: integer("correct_index").notNull(),
  explanationAr: text("explanation_ar").notNull(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("student"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const enrollments = pgTable(
  "enrollments",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    courseId: integer("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    enrolledAt: timestamp("enrolled_at").defaultNow().notNull(),
    lastLessonId: integer("last_lesson_id"),
  },
  (table) => [
    uniqueIndex("enrollments_user_course_idx").on(table.userId, table.courseId),
  ]
);

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: integer("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    completed: boolean("completed").notNull().default(false),
    watchedSeconds: integer("watched_seconds").notNull().default(0),
    quizPassed: boolean("quiz_passed").notNull().default(false),
    personalNote: text("personal_note").notNull().default(""),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("lesson_progress_user_lesson_idx").on(
      table.userId,
      table.lessonId
    ),
  ]
);

export const aiTutorMessages = pgTable("ai_tutor_messages", {
  id: serial("id").primaryKey(),
  sessionKey: text("session_key").notNull(),
  courseId: integer("course_id"),
  lessonId: integer("lesson_id"),
  language: text("language"),
  role: text("role").notNull(), // 'user' | 'assistant'
  content: text("content").notNull(),
  codeSnippet: text("code_snippet"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const communityQuestions = pgTable("community_questions", {
  id: serial("id").primaryKey(),
  authorName: text("author_name").notNull(),
  category: text("category").notNull(),
  language: text("language").notNull(),
  titleAr: text("title_ar").notNull(),
  bodyAr: text("body_ar").notNull(),
  aiAnswerAr: text("ai_answer_ar").notNull(),
  upvotes: integer("upvotes").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
