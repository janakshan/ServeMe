/**
 * Teacher-specific type definitions for ServeMe Education Service
 */

export interface Qualification {
  degree: string;
  institution: string;
  year: number;
  field: string;
}

export interface TeacherProfile {
  id: string;
  specialization: string[];
  qualifications: Qualification[];
  rating: number;
  studentsCount: number;
  activeStudents: number;
  coursesCount: number;
  experience: string;
  bio: string;
  subjects: string[];
}

export interface TeacherUser {
  id: string;
  email: string;
  name: string;
  role: 'teacher';
  avatar?: string;
  teacherProfile: TeacherProfile;
}

export interface TeacherDashboardStats {
  totalStudents: number;
  activeCourses: number;
  pendingGrading: number;
  upcomingClasses: number;
  averageRating: number;
  totalRevenue?: number;
  activeStudents: number;
}

export interface StudentPerformanceCard {
  studentId: string;
  name: string;
  avatar?: string;
  overallGrade: string;
  gradePercentage: number;
  attendance: number;
  completionRate: number;
  lastActive: string;
  recentScores: number[];
  trend: 'improving' | 'declining' | 'stable';
  enrolledCourses: number;
  totalXP: number;
  currentStreak: number;
}

export interface PendingGrading {
  id: string;
  examId: string;
  examTitle: string;
  studentId: string;
  studentName: string;
  studentAvatar?: string;
  submittedAt: string;
  questionsCount: number;
  priority: 'high' | 'medium' | 'low';
  examType: 'practice' | 'competition' | 'generated';
  subject: string;
  totalMarks: number;
}

export type ActivityType = 'enrollment' | 'submission' | 'message' | 'achievement';

export interface ActivityFeedItem {
  id: string;
  type: ActivityType;
  studentId: string;
  studentName: string;
  studentAvatar?: string;
  content: string;
  timestamp: string;
  actionRequired?: boolean;
  isRead: boolean;
  relatedId?: string; // courseId, examId, etc.
  relatedTitle?: string;
}

export interface TeacherDashboardData {
  stats: TeacherDashboardStats;
  recentActivity: ActivityFeedItem[];
  upcomingClasses: UpcomingClass[];
  pendingGrading: PendingGrading[];
}

export interface UpcomingClass {
  id: string;
  title: string;
  subject: string;
  date: string;
  time: string;
  duration: string;
  studentsCount: number;
  maxStudents: number;
  status: 'scheduled' | 'confirmed' | 'cancelled';
  meetingLink?: string;
}

export interface QuickAction {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  route: string;
  gradient: string[];
  iconColor: string;
}

// Course Management Types
export interface CourseLesson {
  id: string;
  title: string;
  type: 'video' | 'text' | 'quiz';
  duration: string;
  order: number;
  isPublished: boolean;
  completionRate: number;
  averageScore?: number;
}

export interface CourseEnrollment {
  id: string;
  studentId: string;
  studentName: string;
  studentAvatar?: string;
  enrolledAt: string;
  status: 'pending' | 'approved' | 'rejected';
  progress: number;
  lastAccessed: string;
  completedLessons: number;
  totalLessons: number;
}

export interface TeacherCourse {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category: string;
  subject: string;
  rating: number;
  reviewCount: number;
  enrolledCount: number;
  pendingEnrollments: number;
  revenue: number;
  lessons: CourseLesson[];
  isPublished: boolean;
  createdAt: string;
  lastUpdated: string;
  analytics: CourseAnalytics;
}

export interface CourseAnalytics {
  completionRate: number;
  averageProgress: number;
  averageTimePerLesson: number;
  dropoutPoints: DropoutPoint[];
  studentEngagement: number;
  topPerformers: string[];
  strugglingStudents: string[];
}

export interface DropoutPoint {
  lessonId: string;
  lessonTitle: string;
  dropoutRate: number;
}

// Live Class Management Types

export type ClassStatus = 'scheduled' | 'live' | 'completed' | 'cancelled';
export type RegistrationStatus = 'registered' | 'waitlisted' | 'cancelled';
export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface ClassMaterial {
  id: string;
  title: string;
  type: 'pdf' | 'video' | 'document' | 'link';
  url: string;
  uploadedAt: string;
  size?: string;
}

export interface ClassAgendaItem {
  id: string;
  title: string;
  duration: number; // minutes
  completed?: boolean;
}

export interface ClassStudent {
  studentId: string;
  studentName: string;
  studentAvatar?: string;
  registrationStatus: RegistrationStatus;
  registeredAt: string;
  attendance?: AttendanceStatus;
  attendanceMarkedAt?: string;
  participationNotes?: string;
  participationScore?: number; // 1-5
}

export interface ClassFeedback {
  id: string;
  studentId: string;
  studentName: string;
  rating: number; // 1-5
  comment?: string;
  submittedAt: string;
}

export interface LiveClass {
  id: string;
  title: string;
  subject: string;
  description: string;
  date: string;
  time: string;
  duration: number; // minutes
  status: ClassStatus;

  // Capacity
  capacity: number;
  registeredCount: number;
  waitlistCount: number;
  attendanceCount?: number;

  // Meeting details
  meetingLink?: string;
  meetingId?: string;
  meetingPassword?: string;

  // Pre-class
  materials: ClassMaterial[];
  agenda: ClassAgendaItem[];
  reminderSent: boolean;

  // Post-class
  recordingUrl?: string;
  recordingDuration?: number;
  averageRating?: number;
  feedbackCount?: number;

  // Students
  students: ClassStudent[];

  // Metadata
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleClassData {
  title: string;
  subject: string;
  description: string;
  date: string;
  time: string;
  duration: number;
  capacity: number;
  meetingLink?: string;
}

// Teacher Profile & Portfolio Types

export interface TeacherReview {
  id: string;
  studentId: string;
  studentName: string;
  studentAvatar?: string;
  courseId?: string;
  courseTitle?: string;
  rating: number; // 1-5
  comment: string;
  reviewDate: string;
  teacherReply?: {
    message: string;
    repliedAt: string;
  };
  helpful: number; // helpful count
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'milestone' | 'excellence' | 'community' | 'special';
  earnedDate: string;
  progress?: {
    current: number;
    target: number;
  };
  unlocked: boolean;
}

export interface ProfessionalStats {
  totalStudentsTaught: number;
  totalCourses: number;
  totalClasses: number;
  averageRating: number;
  totalReviews: number;
  completionRate: number; // percentage
  responseRate: number; // percentage
  averageResponseTime: string;
  studentSatisfaction: number; // percentage
  retentionRate: number; // percentage
  successRate: number; // percentage (students passing)
}

export interface FeaturedCourse {
  courseId: string;
  featured: boolean;
  order: number;
}

export interface TeacherPublicProfile {
  id: string;
  name: string;
  avatar?: string;
  bio: string;
  tagline?: string;
  specialization: string[];
  qualifications: Qualification[];
  experience: string;
  subjects: string[];
  rating: number;
  reviewCount: number;
  studentCount: number;
  joinedDate: string;
  featuredCourses: FeaturedCourse[];
  achievements: Achievement[];
  stats: ProfessionalStats;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    website?: string;
  };
}

// Exam Management Types

export type ExamStatus = 'draft' | 'scheduled' | 'active' | 'completed' | 'archived';
export type QuestionType = 'mcq' | 'essay' | 'short_answer' | 'true_false';
export type GradingStatus = 'not_graded' | 'auto_graded' | 'partially_graded' | 'fully_graded';

export interface ExamQuestion {
  id: string;
  type: QuestionType;
  question: string;
  marks: number;
  options?: string[]; // For MCQ and True/False
  correctAnswer?: string | number; // For auto-grading
  explanation?: {
    text?: string;
    videoUrl?: string;
  };
  difficulty: 'easy' | 'medium' | 'hard';
  subject: string;
  unit?: string;
  topic?: string;
}

export interface ExamSubmission {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  studentAvatar?: string;
  submittedAt: string;
  startedAt: string;
  timeTaken: number; // minutes
  answers: Record<string, any>; // questionId -> answer
  score?: number;
  totalMarks: number;
  gradingStatus: GradingStatus;
  feedback?: string;
}

export interface QuestionAnalytics {
  questionId: string;
  totalAttempts: number;
  correctAttempts: number;
  averageTimeSpent: number; // seconds
  difficultyRating: number; // 1-5 based on performance
}

export interface ExamAnalytics {
  totalAssigned: number;
  totalSubmitted: number;
  totalGraded: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  averageTimeSpent: number; // minutes
  passRate: number; // percentage
  questionAnalytics: QuestionAnalytics[];
  scoreDistribution: {
    range: string; // e.g., "0-20", "21-40"
    count: number;
  }[];
}

export interface TeacherExam {
  id: string;
  title: string;
  description: string;
  subject: string;
  unit?: string;
  topic?: string;
  status: ExamStatus;

  // Questions
  questions: ExamQuestion[];
  totalMarks: number;
  passingMarks: number;

  // Scheduling
  scheduledDate?: string;
  deadline?: string;
  duration: number; // minutes

  // Assignment
  assignedTo: {
    type: 'all' | 'specific_students' | 'specific_classes';
    studentIds?: string[];
    classIds?: string[];
  };

  // Submissions
  submissions: ExamSubmission[];

  // Settings
  shuffleQuestions: boolean;
  showResults: boolean;
  allowRetake: boolean;

  // Analytics
  analytics?: ExamAnalytics;

  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface CreateExamData {
  title: string;
  description: string;
  subject: string;
  unit?: string;
  topic?: string;
  questions: ExamQuestion[];
  duration: number;
  passingMarks: number;
  scheduledDate?: string;
  deadline?: string;
  assignedTo: TeacherExam['assignedTo'];
  shuffleQuestions: boolean;
  showResults: boolean;
  allowRetake: boolean;
}
