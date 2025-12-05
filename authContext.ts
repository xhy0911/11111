import { createContext } from "react";

// 定义历史学科五大核心素养评分接口
export interface CoreLiteracyScores {
  materialism: number; // 唯物史观
  spacetime: number; // 时空观念
  evidence: number; // 史料实证
  interpretation: number; // 历史解释
  patriotism: number; // 家国情怀
}

// 定义详细评价接口
export interface DetailedReview {
  summary: string; // 导师综述
  strengths: string; // 亮点剖析
  weaknesses: string; // 失分诊断
  advice: string; // 进阶建议
}

// 定义作业提交记录接口
export interface SubmissionRecord {
  id: string;
  time: string;
  name: string;
  site: string;
  text: string;
  imgPath: string | null;
  status: "pending" | "graded";
  aiResult: AIAnalysisResult | null;
}

// 定义AI分析结果接口
export interface AIAnalysisResult {
  is_valid: boolean;
  rejection_reason?: string;
  grade: string;
  features: string;
  keywords: string;
  verdict: string;
  details: string;
  error?: string;
  // 核心素养相关字段
  scores?: CoreLiteracyScores;
  comment_title?: string;
  detailed_review?: DetailedReview;
  // 教师评价相关字段
  teacher_comments?: string;
  improvement_suggestions?: string;
  strengths?: string;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  role: "student" | "teacher" | null;
  setIsAuthenticated: (value: boolean) => void;
  setRole: (role: "student" | "teacher" | null) => void;
  logout: () => void;
  submissions: SubmissionRecord[];
  addSubmission: (submission: Omit<SubmissionRecord, "id" | "time">) => void;
  updateSubmission: (id: string, data: Partial<SubmissionRecord>) => void;
  deleteSubmission: (id: string) => void;
  loadSubmissions: () => void;
  classroomId: string;
  setClassroomId: (id: string) => void;
  generateClassroomId: () => string;
  isLoading?: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  role: null,
  setIsAuthenticated: () => {},
  setRole: () => {},
  logout: () => {},
  submissions: [],
  addSubmission: () => {},
  updateSubmission: () => {},
  loadSubmissions: () => {},
});