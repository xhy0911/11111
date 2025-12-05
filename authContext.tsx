import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { AuthContext, AuthContextType, SubmissionRecord } from "./authContext";

interface AuthProviderProps {
  children: React.ReactNode;
}

// 默认存储键，当没有指定教室ID时使用
const DEFAULT_STORAGE_KEY = "homework_submissions";
// 教室ID存储键
const CLASSROOM_ID_STORAGE_KEY = "current_classroom_id";

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [role, setRole] = useState<"student" | "teacher" | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [classroomId, setClassroomId] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // 从URL获取参数
  const getUrlParam = (paramName: string): string | null => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(paramName);
  };
  
  // 生成唯一的教室ID
  const generateClassroomId = () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const id = `class_${timestamp}_${random}`;
    setClassroomId(id);
    localStorage.setItem(CLASSROOM_ID_STORAGE_KEY, id);
    return id;
  };

  // 获取当前使用的存储键
  const getStorageKey = () => {
    return classroomId ? `homework_submissions_${classroomId}` : DEFAULT_STORAGE_KEY;
  };

  // 从localStorage加载数据
  useEffect(() => {
    // 首先从URL获取教室ID
    const urlClassroomId = getUrlParam('classroomId');
    if (urlClassroomId) {
      setClassroomId(urlClassroomId);
      localStorage.setItem(CLASSROOM_ID_STORAGE_KEY, urlClassroomId);
    } else {
      // 尝试从localStorage获取教室ID
      const savedClassroomId = localStorage.getItem(CLASSROOM_ID_STORAGE_KEY);
      if (savedClassroomId) {
        setClassroomId(savedClassroomId);
      }
    }
  }, []);

  // 当教室ID变化时重新加载数据
  useEffect(() => {
    if (classroomId) {
      loadSubmissions();
    }
  }, [classroomId]);

  const logout = () => {
    setIsAuthenticated(false);
    setRole(null);
    // 保留教室ID
  };

  const addSubmission = (submission: Omit<SubmissionRecord, "id" | "time">) => {
    const newSubmission: SubmissionRecord = {
      ...submission,
      id: Date.now().toString(),
      time: new Date().toLocaleString(),
    };
    
    try {
      const updatedSubmissions = [...submissions, newSubmission];
      setSubmissions(updatedSubmissions);
      localStorage.setItem(getStorageKey(), JSON.stringify(updatedSubmissions));
      
      // 为了确保数据同步，立即重新加载一次
      setTimeout(() => {
        loadSubmissions();
      }, 300);
      
      // 提示用户数据已保存
      toast.success("作业已保存，数据已同步！");
    } catch (error) {
      console.error("添加作业失败:", error);
      toast.error("保存作业失败，请检查网络或存储空间");
    }
  };

  const updateSubmission = (id: string, data: Partial<SubmissionRecord>) => {
    try {
      const updatedSubmissions = submissions.map(sub => 
        sub.id === id ? { ...sub, ...data } : sub
      );
      
      setSubmissions(updatedSubmissions);
      localStorage.setItem(getStorageKey(), JSON.stringify(updatedSubmissions));
      
      // 立即重新加载以确保同步
      setTimeout(() => {
        loadSubmissions();
      }, 300);
    } catch (error) {
      console.error("更新作业失败:", error);
      toast.error("更新作业失败，请稍后重试");
    }
  };

  const deleteSubmission = (id: string) => {
    try {
      const updatedSubmissions = submissions.filter(sub => sub.id !== id);
      setSubmissions(updatedSubmissions);
      localStorage.setItem(getStorageKey(), JSON.stringify(updatedSubmissions));
      
      // 立即重新加载
      setTimeout(() => {
        loadSubmissions();
      }, 300);
    } catch (error) {
      console.error("删除作业失败:", error);
      toast.error("删除作业失败，请稍后重试");
    }
  };

  const loadSubmissions = () => {
    if (!classroomId) return;
    
    setIsLoading(true);
    try {
      const storedData = localStorage.getItem(getStorageKey());
      if (storedData) {
        const parsedData = JSON.parse(storedData) as SubmissionRecord[];
        // 按时间降序排序，确保最新的在前面
        parsedData.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
        setSubmissions(parsedData);
      } else {
        setSubmissions([]);
      }
    } catch (error) {
      console.error("Failed to load submissions from localStorage:", error);
      setSubmissions([]);
      toast.error("加载作业数据失败，请稍后重试");
    } finally {
      setIsLoading(false);
    }
  };

  // 强制刷新数据的方法
  const forceRefreshSubmissions = () => {
    if (classroomId) {
      setIsLoading(true);
      // 添加一个小延迟，让用户看到刷新效果
      setTimeout(() => {
        loadSubmissions();
        toast.success("数据已刷新！");
      }, 500);
    } else {
      toast.warning("请先设置教室ID");
    }
  };

  const value: AuthContextType = {
    isAuthenticated,
    role,
    setIsAuthenticated,
    setRole,
    logout,
    submissions,
    addSubmission,
    updateSubmission,
    deleteSubmission,
    loadSubmissions: forceRefreshSubmissions, // 替换为强制刷新方法
    classroomId,
    setClassroomId,
    generateClassroomId
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}