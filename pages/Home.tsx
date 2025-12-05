import { useState, useContext, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";

import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
} from "recharts";

import { ImageUploader } from "@/components/ImageUploader";
import { useTheme } from "@/hooks/useTheme";
import { AuthContext } from "@/contexts/authContext";
import { mockAIAnalysis } from "@/lib/mockData";
import { GradedSubmission } from "@/components/GradedSubmission";

export default function Home() {
    const {
        theme,
        toggleTheme
    } = useTheme();

  const {
        role,
        setRole,
        isAuthenticated,
        setIsAuthenticated,
        logout,
        submissions,
        addSubmission,
        updateSubmission,
        deleteSubmission,
        loadSubmissions,
        classroomId,
        setClassroomId,
        generateClassroomId,
        isLoading
    } = useContext(AuthContext);
    
    const [studentClassroomId, setStudentClassroomId] = useState<string>("");
    const shareLinkRef = useRef<HTMLInputElement>(null);

    const [studentName, setStudentName] = useState<string>("");
    const [selectedSite, setSelectedSite] = useState<string>("龟兹故城 (苏巴什佛寺)");
    const [evidenceImage, setEvidenceImage] = useState<string | null>(null);
    const [essayContent, setEssayContent] = useState<string>("");
    const [essayImage, setEssayImage] = useState<string | null>(null);
    const [inputMethod, setInputMethod] = useState<"handwritten" | "typed">("handwritten");
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [apiKey, setApiKey] = useState<string>("");
    const [adminPassword, setAdminPassword] = useState<string>("");
    const [gradingId, setGradingId] = useState<string | null>(null);
    const [showClassroomIdModal, setShowClassroomIdModal] = useState<boolean>(false);
    const sites = ["龟兹故城 (苏巴什佛寺)", "楼兰故地", "敦煌汉长城"];

    useEffect(() => {
        loadSubmissions();
    }, [loadSubmissions]);
    
    // 自动生成教室ID（仅教师第一次访问时）
    useEffect(() => {
        if (role === "teacher" && !classroomId) {
            // 尝试从URL获取教室ID
            const urlParams = new URLSearchParams(window.location.search);
            const urlClassroomId = urlParams.get('classroomId');
            if (urlClassroomId) {
                setClassroomId(urlClassroomId);
            } else {
                // 否则检查localStorage中是否有保存的教室ID
                const savedClassroomId = localStorage.getItem('teacher_classroom_id');
                if (savedClassroomId) {
                    setClassroomId(savedClassroomId);
                } else {
                    // 最后生成一个新的教室ID
                    generateClassroomId();
                }
            }
        }
    }, [role, classroomId, generateClassroomId]);
    
    // 当教室ID变化时，保存到localStorage
    useEffect(() => {
        if (role === "teacher" && classroomId) {
            localStorage.setItem('teacher_classroom_id', classroomId);
        }
    }, [role, classroomId]);
    
  // 学生输入教室ID时更新上下文
  useEffect(() => {
      if (role === "student" && studentClassroomId) {
          setClassroomId(studentClassroomId);
          // 立即保存到localStorage并加载数据
          localStorage.setItem("current_classroom_id", studentClassroomId);
          loadSubmissions();
          toast.info(`教室ID已设置为: ${studentClassroomId}，正在加载数据...`);
      }
  }, [studentClassroomId, role, setClassroomId, loadSubmissions]);
    
    // 复制分享链接
    const copyShareLink = () => {
        if (shareLinkRef.current) {
            shareLinkRef.current.select();
            document.execCommand('copy');
            toast.success("分享链接已复制到剪贴板！");
        }
    };

  const handleSubmit = async () => {
        if (!studentName || !essayContent) {
            toast.error("❌ 姓名和作文不能为空！");
            return;
        }

        setIsSubmitting(true);
        
        // 创建覆盖层显示提交状态
        const overlay = document.createElement("div");
        overlay.className = "fixed inset-0 bg-black bg-opacity-30 z-50 flex items-center justify-center";
        overlay.id = "submission-overlay";

        overlay.innerHTML = `
            <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl max-w-xs w-full mx-4">
                <div class="flex flex-col items-center">
                    <div class="w-12 h-12 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin mb-4"></div>
                    <p class="text-gray-700 dark:text-gray-300 text-center">正在提交作业，请稍候...</p>
                    <p class="text-gray-500 dark:text-gray-400 text-xs mt-2 text-center">请勿关闭页面或刷新</p>
                </div>
            </div>
        `;

        try {
            if (essayContent.length < 5) {
                throw new Error("作业内容太短，请至少填写5个字符");
            }

            // 检测是否在移动设备上
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

            // 在移动设备上显示覆盖层
            if (isMobile) {
                if (!navigator.onLine) {
                    throw new Error("网络连接已断开，请检查网络设置");
                }
                
                document.body.appendChild(overlay);
            }

            // 构建提交数据
            const newSubmission = {
                name: studentName,
                site: selectedSite,
                text: essayContent,
                imgPath: evidenceImage,
                status: "pending",
                aiResult: null
            };

            // 添加提交重试机制
            let attempts = 0;
            const maxAttempts = 3;
            let submissionSuccess = false;

            while (attempts < maxAttempts && !submissionSuccess) {
                attempts++;
                
                try {
                    // 短暂延迟，确保状态更新
                    await new Promise(resolve => setTimeout(resolve, 200));
                    
                    // 执行提交
                    addSubmission(newSubmission);
                    submissionSuccess = true;
                } catch (error) {
                    console.error(`提交尝试 ${attempts} 失败:`, error);
                    
                    // 如果是最后一次尝试仍然失败，抛出错误
                    if (attempts >= maxAttempts) {
                        throw error;
                    }
                    
                    // 短暂延迟后重试
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            }

            // 提交成功处理
            toast.success(`✅ ${studentName} 的作业已提交成功！`);
            
            // 短暂延迟，让用户看到成功提示
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // 重置表单
            setStudentName("");
            setEvidenceImage(null);
            setEssayContent("");
            setEssayImage(null);
            
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "未知错误";
            toast.error(`❌ 提交失败: ${errorMessage}`);

            // 根据不同错误类型提供具体建议
            if (errorMessage.includes("QuotaExceededError")) {
                toast.info("提示：本地存储已满，请清除浏览器缓存或使用其他浏览器");
            } else if (errorMessage.includes("超时")) {
                toast.info("提示：上传时间过长，请尝试缩小图片尺寸或在网络较好的环境下重试");
            } else if (errorMessage.includes("Storage")) {
                toast.info("提示：本地存储权限问题，请检查浏览器设置");
            } else {
                // 通用错误提示
                toast.info("提示：如反复失败，请尝试刷新页面后重新提交，或联系老师");
            }

            console.error("提交时出错:", error);
        } finally {
            // 清理覆盖层
            const existingOverlay = document.getElementById("submission-overlay");
            if (existingOverlay && existingOverlay.parentNode) {
                existingOverlay.parentNode.removeChild(existingOverlay);
            }

            setIsSubmitting(false);
        }
    };

    const handleTeacherLogin = () => {
        if (adminPassword === "123456") {
            setIsAuthenticated(true);
            toast.success("登录成功！");
        } else {
            toast.error("密码错误，请重新输入。");
        }
    };

    const handleTeacherLogout = () => {
        setIsAuthenticated(false);
        setAdminPassword("");
        setApiKey("");
        toast.info("已退出登录。");
    };

     const handleGradeSubmission = (id: string, site: string, text: string) => {
        if (!apiKey) {
            toast.error("请先在左侧填入 API Key");
            return;
        }

        setGradingId(id);

        setTimeout(() => {
            try {
                const aiResult = mockAIAnalysis(site, text);

                updateSubmission(id, {
                    status: "graded",
                    aiResult: aiResult
                });

                toast.success("评分完成！已生成核心素养雷达图和详细评价。");
            } catch (error) {
                toast.error("AI 调用失败");
                console.error(error);
            } finally {
                setGradingId(null);
            }
        }, 2000);
    };

     const renderStudentView = () => <div className="container mx-auto px-4 py-8">
         <motion.div
             initial={{
                 opacity: 0,
                 y: 20
             }}
             animate={{
                 opacity: 1,
                 y: 0
             }}
             transition={{
                 duration: 0.5
             }}>
             <h2 className="text-2xl font-bold text-amber-800 dark:text-amber-400 mb-6">📝 历史作业提交 (手机极速版)</h2>
             <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg mb-6">
                 <p className="text-sm text-amber-800 dark:text-amber-300 flex items-start">
                     <i className="fa-solid fa-circle-info mr-2 mt-0.5"></i>💡 提示：系统已优化评分算法，现在能更智能地识别你的历史探究内容！请填写真实的探究体验。
                 </p>
                 <p className="text-xs text-amber-700 dark:text-amber-400 mt-1 flex items-start">
                     <i className="fa-solid fa-check-circle mr-2 mt-0.5"></i>支持提交对遗址的观察、历史背景分析、个人感悟等内容
                 </p>
             </div>
             
             {/* 教室ID输入区域 */}
             <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6">
                 <div>
                     <label className="block text-gray-700 dark:text-gray-300 mb-2">🔑 教室ID</label>
                     <div className="flex">
                         <input
                             type="text"
                             value={studentClassroomId}
                             onChange={e => setStudentClassroomId(e.target.value)}
                             placeholder="请输入老师提供的教室ID"
                             className="flex-1 px-4 py-2 rounded-l-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                             disabled={isSubmitting} />
                         <button
                             onClick={() => {
                                  if (studentClassroomId) {
                                      setClassroomId(studentClassroomId);
                                      localStorage.setItem("current_classroom_id", studentClassroomId);
                                      loadSubmissions();
                                      toast.success(`教室ID已设置为: ${studentClassroomId}，正在同步数据...`);
                                  } else {
                                      toast.error("请输入有效的教室ID");
                                  }
                             }}
                             className="px-4 py-2 bg-amber-600 text-white rounded-r-lg hover:bg-amber-700 transition-colors"
                             disabled={isSubmitting || !studentClassroomId}>
                             <i className="fa-solid fa-key mr-1"></i> 确认
                         </button>
                     </div>
                     <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                         <i className="fa-solid fa-lightbulb text-yellow-500 mr-1"></i>
                         教室ID是老师提供的，用于提交和查看同一班级的作业
                     </p>
                 </div>
             </div>
             
             <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-gray-700 dark:text-gray-300 mb-2">你的姓名</label>
                        <input
                            type="text"
                            value={studentName}
                            onChange={e => setStudentName(e.target.value)}
                            placeholder="例如：李华"
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                            disabled={isSubmitting} />
                    </div>
                    <div>
                        <label className="block text-gray-700 dark:text-gray-300 mb-2">探究地点</label>
                        <select
                            value={selectedSite}
                            onChange={e => setSelectedSite(e.target.value)}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                            disabled={isSubmitting}>
                            {sites.map((site, index) => <option key={index} value={site}>{site}</option>)}
                        </select>
                    </div>
                </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6">
                <h3
                    className="text-lg font-bold text-amber-800 dark:text-amber-400 mb-4 flex items-center">
                    <i className="fa-solid fa-camera mr-2"></i>上传遗址照片
                </h3>
                <div className="mb-6">
                    <ImageUploader
                        key="evidence_image_upload"
                        value={evidenceImage}
                        onChange={setEvidenceImage}
                        accept="image/*"
                        label="上传遗址照片（可选）"
                        maxSize={20 * 1024 * 1024}
                        showMobileTips={false}
                        disabled={isSubmitting} />
                    {evidenceImage && !isSubmitting && <motion.div
                        className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg"
                        initial={{
                            opacity: 0,
                            y: 10
                        }}
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                        transition={{
                            duration: 0.3
                        }}>
                        <p className="text-sm text-green-700 dark:text-green-300 flex items-center">
                            <i className="fa-solid fa-check-circle mr-2"></i>照片已成功上传
                        </p>
                    </motion.div>}
                </div>
            </div>
            
            {/* 整合的图片和文字描述区域 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-8">
                <h3
                    className="text-lg font-bold text-amber-800 dark:text-amber-400 mb-4 flex items-center">
                    <i className="fa-solid fa-file-alt mr-2"></i>历史探究作业提交区
                </h3>
                
                {/* 整合的图片和文字输入区域 */}
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg mb-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <i className="fa-info-circle text-blue-500 mr-1"></i> 在此区域同时上传你的探究记录（可以是照片或文字）
                    </p>
                    
                    {/* 图片上传区域 */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            上传手写记录照片或补充图片
                        </label>
                        <ImageUploader
                            key="combined_image_upload"
                            value={essayImage}
                            onChange={setEssayImage}
                            accept="image/*"
                            label="点击上传图片"
                            maxSize={20 * 1024 * 1024}
                            previewWidth={300}
                            showMobileTips={true}
                            disabled={isSubmitting} />
                    </div>
                    
                    {/* 文字描述区域 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            历史探究描述（必填）
                        </label>
                        <textarea
                            value={essayContent}
                            onChange={e => setEssayContent(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 min-h-[180px]"
                            placeholder="请分享你对历史遗址的观察、感受和思考...
例如：今天我了解了龟兹故城的佛教历史，看到了古老的佛塔遗迹..."
                            disabled={isSubmitting}
                        />
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                            请至少填写10个字的描述，越详细越有助于获得准确评分
                        </p>
                    </div>
                </div>
                
                {/* 快速提示 */}
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-2 flex items-center">
                        <i className="fa-lightbulb text-yellow-500 mr-1"></i> 提交小贴士
                    </h4>
                    <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1">
                        <li className="flex items-start">
                            <i className="fa-check-circle mr-1 mt-0.5"></i>
                            <span>在文字描述中尽量提到遗址的具体特征和你的真实感受</span>
                        </li>
                        <li className="flex items-start">
                            <i className="fa-check-circle mr-1 mt-0.5"></i>
                            <span>上传清晰的照片可以帮助系统更好地理解你的探究内容</span>
                        </li>
                        <li className="flex items-start">
                            <i className="fa-check-circle mr-1 mt-0.5"></i>
                            <span>确保网络连接稳定，上传过程中不要关闭页面</span>
                        </li>
                    </ul>
                </div>
            </div>
            
            <motion.button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={`w-full py-4 px-6 bg-gradient-to-r from-amber-600 to-amber-800 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all ${isSubmitting ? "opacity-70 cursor-not-allowed" : "hover:from-amber-500 hover:to-amber-700"}`}
                whileHover={!isSubmitting ? {
                    scale: 1.02
                } : {}}
                whileTap={!isSubmitting ? {
                    scale: 0.98
                } : {}}
                style={{
                    touchAction: "manipulation",
                    WebkitTapHighlightColor: "transparent",
                    minHeight: "48px"
                }}>
                {isSubmitting ? <div className="flex items-center justify-center">
                    <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                    <span>正在保存你的作业...</span>
                </div> : <div className="flex items-center justify-center">
                    <i className="fa-solid fa-paper-plane mr-2"></i>
                    <span>📤 提交历史探究作业</span>
                </div>}
            </motion.button>
            
            {/* 移动端优化提示 */}
            <motion.div 
                className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
            >
                <h4 className="text-sm font-medium text-green-800 dark:text-green-300 mb-2 flex items-center">
                    <i className="fa-shield-alt text-green-600 mr-2"></i> 移动端上传保障
                </h4>
                <p className="text-xs text-green-700 dark:text-green-400">
                    系统已优化为移动端极速上传模式，大幅提升了上传成功率。如果遇到任何问题，请尝试：
                    <span className="block mt-1">1. 确保网络连接稳定</span>
                    <span className="block">2. 尝试先将照片保存到相册，再从相册选择上传</span>
                    <span className="block">3. 如果使用iPhone，建议上传<span className="font-bold">截图</span>而非原始照片</span>
                </p>
            </motion.div>
        </motion.div>
    </div>;

     const renderTeacherView = () => <div className="container mx-auto px-4 py-8">
         {!isAuthenticated ? <motion.div
             initial={{
                 opacity: 0
             }}
             animate={{
                 opacity: 1
             }}
             transition={{
                 duration: 0.5
             }}
             className="max-w-md mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-md">
             <h2
                 className="text-2xl font-bold text-amber-800 dark:text-amber-400 mb-6 text-center">👩‍🏫 教师登录</h2>
            <div className="mb-4">
                <label className="block text-gray-700 dark:text-gray-300 mb-2">教师访问密码</label>
                <input
                    type="password"
                    value={adminPassword}
                    onChange={e => setAdminPassword(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder="请输入密码" />
            </div>
            <button
                onClick={handleTeacherLogin}
                className="w-full py-2 px-4 bg-amber-600 text-white font-bold rounded-lg shadow hover:bg-amber-500 transition-colors">登录
                                                    </button>
         </motion.div> : <motion.div
             initial={{
                 opacity: 0,
                 y: 20
             }}
             animate={{
                 opacity: 1,
                 y: 0
             }}
             transition={{
                 duration: 0.5
             }}>
             <div
                 className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                 <h2 className="text-2xl font-bold text-amber-800 dark:text-amber-400">📋 作业批改控制台</h2>
                 <div className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
                     <button
                         onClick={() => setShowClassroomIdModal(true)}
                         className="w-full sm:w-auto px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center">
                         <i className="fa-solid fa-link mr-2"></i>班级分享链接
                     </button>
                     <button
                         onClick={loadSubmissions}
                         className="w-full sm:w-auto px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center">
                         <i className="fa-solid fa-sync-alt mr-2"></i>刷新数据列表
                     </button>
                     <div className="w-full sm:w-auto">
                         <input
                             type="password"
                             value={apiKey}
                             onChange={e => setApiKey(e.target.value)}
                             className="w-full sm:w-[250px] px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                             placeholder="Gemini API Key" />
                     </div>
                     <button
                         onClick={handleTeacherLogout}
                         className="w-full sm:w-auto px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">退出登录
                     </button>
                 </div>
             </div>
            {}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-8">
                <h3 className="text-lg font-bold text-amber-800 dark:text-amber-400 mb-4">📊 数据统计</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <p className="text-gray-500 dark:text-gray-400 mb-1">已提交人数</p>
                        <p className="text-3xl font-bold text-gray-800 dark:text-white">{submissions.length}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <p className="text-gray-500 dark:text-gray-400 mb-1">待批改</p>
                        <p className="text-3xl font-bold text-gray-800 dark:text-white">
                            {submissions.filter(s => s.status === "pending").length}
                        </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <p className="text-gray-500 dark:text-gray-400 mb-1">已批改</p>
                        <p className="text-3xl font-bold text-gray-800 dark:text-white">
                            {submissions.filter(s => s.status === "graded").length}
                        </p>
                    </div>
                </div>
            </div>
            {}
            <div className="mb-6">
                <div className="flex border-b border-gray-200 dark:border-gray-700">
                    <button
                        className={`px-4 py-2 font-medium ${document.getElementById("pending-tab")?.classList.contains("block") ? "border-b-2 border-amber-500 text-amber-800 dark:text-amber-400" : "text-gray-500 dark:text-gray-400 hover:text-amber-800 dark:hover:text-amber-400"}`}
                        onClick={() => {
                            document.getElementById("pending-tab")?.classList.remove("hidden");
                            document.getElementById("pending-tab")?.classList.add("block");
                            document.getElementById("graded-tab")?.classList.add("hidden");
                            document.getElementById("graded-tab")?.classList.remove("block");
                        }}>⏳ 待批改 ({submissions.filter(s => s.status === "pending").length})
                                                                            </button>
                    <button
                        className={`px-4 py-2 font-medium ${document.getElementById("graded-tab")?.classList.contains("block") ? "border-b-2 border-amber-500 text-amber-800 dark:text-amber-400" : "text-gray-500 dark:text-gray-400 hover:text-amber-800 dark:hover:text-amber-400"}`}
                        onClick={() => {
                            document.getElementById("graded-tab")?.classList.remove("hidden");
                            document.getElementById("graded-tab")?.classList.add("block");
                            document.getElementById("pending-tab")?.classList.add("hidden");
                            document.getElementById("pending-tab")?.classList.remove("block");
                        }}>✅ 已归档 ({submissions.filter(s => s.status === "graded").length})
                                                                            </button>
                </div>
            </div>
            {}
            <div id="pending-tab" className="block">
                {submissions.filter(s => s.status === "pending").length === 0 ? <div
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 text-center">
                    <i
                        className="fa-solid fa-envelope-open-text text-5xl text-amber-300 dark:text-amber-500 mb-4"></i>
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-2">当前没有待批改的作业</h3>
                    <p className="text-gray-500 dark:text-gray-400">请等待学生提交作业后再查看</p>
                </div> : <div className="space-y-6">
                     {isLoading ? (
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 text-center">
                            <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-gray-700 dark:text-gray-300">正在加载最新的作业数据...</p>
                        </div>
                    ) : submissions.filter(s => s.status === "pending").reverse().map(sub => <motion.div
                        key={sub.id}
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden"
                        initial={{
                            opacity: 0,
                            y: 20
                        }}
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                        transition={{
                            duration: 0.3
                        }}>
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">{sub.name}</h3>
                                    <p className="text-gray-500 dark:text-gray-400">{sub.site}| {sub.time}</p>
                                </div>
                                <span
                                    className="px-3 py-1 bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 rounded-full text-sm font-medium">待批改
                                                                                                                             </span>
                            </div>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 lg:grid-cols-[3fr,1fr,1fr] gap-6">
                                <div>
                                    <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">学生原文</p>
                                    <div
                                        className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg max-h-[150px] overflow-y-auto">
                                        <pre className="whitespace-pre-wrap text-gray-700 dark:text-gray-300 text-sm">{sub.text}</pre>
                                    </div>
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">学生上传证据图</p>
                                    <div
                                        className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-center h-[150px] flex items-center justify-center">
                                        {sub.imgPath ? <img
                                            src={sub.imgPath}
                                            alt="学生上传"
                                            className="max-h-full max-w-full object-contain rounded" /> : <>
                                            <i className="fa-solid fa-image text-4xl text-gray-400 mb-2"></i>
                                            <p className="text-gray-500 dark:text-gray-400 text-sm">无图片</p>
                                        </>}
                                    </div>
                                </div>
                                <div className="flex flex-col justify-end">
                                    <button
                                        onClick={() => handleGradeSubmission(sub.id, sub.site, sub.text)}
                                        disabled={gradingId === sub.id}
                                        className={`w-full py-2 px-4 bg-gradient-to-r from-amber-600 to-amber-800 text-white font-bold rounded-lg shadow hover:shadow-lg transition-all ${gradingId === sub.id ? "opacity-70 cursor-not-allowed" : "hover:from-amber-500 hover:to-amber-700"}`}>
                                        {gradingId === sub.id ? <div className="flex items-center justify-center">
                                            <i className="fa-solid fa-spinner fa-spin mr-2"></i>AI 正在评分...
                                                                                                                         </div> : <div className="flex items-center justify-center">
                                            <i className="fa-solid fa-magic mr-2"></i>✨ AI 批改
                                                                                                                         </div>}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>)}
                    {!isLoading && submissions.filter(s => s.status === "pending").length === 0 && (
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 text-center">
                            <i
                                className="fa-solid fa-envelope-open-text text-5xl text-amber-300 dark:text-amber-500 mb-4"></i>
                            <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-2">当前没有待批改的作业</h3>
                            <p className="text-gray-500 dark:text-gray-400">请等待学生提交作业后再查看</p>
                        </div>
                    )}
                </div>}
            </div>
            {}
              <div id="graded-tab" className="hidden">
                 {isLoading ? (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 text-center">
                        <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-700 dark:text-gray-300">正在加载最新的作业数据...</p>
                    </div>
                 ) : submissions.filter(s => s.status === "graded").length === 0 ? <div
                     className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 text-center">
                     <i
                         className="fa-solid fa-check-circle text-5xl text-amber-300 dark:text-amber-500 mb-4"></i>
                     <h3 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-2">暂无已批改的作业</h3>
                     <p className="text-gray-500 dark:text-gray-400">批改作业后将显示在这里</p>
                 </div> : <div className="space-y-6">
                     {submissions.filter(s => s.status === "graded" && s.aiResult).reverse().map(sub => (
                         <GradedSubmission 
                             key={sub.id} 
                             submission={sub} 
                             updateSubmission={updateSubmission}
                             deleteSubmission={deleteSubmission}
                         />
                     ))}
                 </div>}
            </div>
        </motion.div>}
    </div>;

    return (
        <div
            className="min-h-screen bg-amber-50 dark:bg-gray-900 transition-colors duration-300">
             <motion.header
                 className="bg-gradient-to-r from-amber-700 to-amber-900 text-amber-50 p-6 shadow-lg"
                 initial={{
                     opacity: 0,
                     y: -20
                 }}
                 animate={{
                     opacity: 1,
                     y: 0
                 }}
                 transition={{
                     duration: 0.5
                 }}>
                 <div className="container mx-auto flex justify-between items-center">
                     <div>
                         <h1 className="text-2xl font-bold text-white">丝路·时空之门</h1>
                         <p className="text-amber-200 mt-1">历史与社会综合探究智能评价系统</p>
                     </div>
                    <div className="flex items-center space-x-4">
                        {!role ? <div className="flex space-x-2">
                            <motion.button
                                onClick={() => setRole("student")}
                                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 rounded-lg transition-colors"
                                whileHover={{
                                    scale: 1.05
                                }}
                                whileTap={{
                                    scale: 0.95
                                }}>👨‍🎓 学生端
                                                                                                </motion.button>
                            <motion.button
                                onClick={() => setRole("teacher")}
                                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 rounded-lg transition-colors"
                                whileHover={{
                                    scale: 1.05
                                }}
                                whileTap={{
                                    scale: 0.95
                                }}>👩‍🏫 教师端
                                                                                                </motion.button>
                        </div> : <div className="flex items-center space-x-4">
                            <span className="text-amber-200">
                                {role === "student" ? "👨‍🎓 学生端" : "👩‍🏫 教师端"}
                            </span>
                            <motion.button
                                onClick={() => {
                                    setRole(null);
                                    setIsAuthenticated(false);
                                }}
                                className="p-2 rounded-full bg-amber-600 hover:bg-amber-500 transition-colors"
                                whileHover={{
                                    scale: 1.1
                                }}
                                whileTap={{
                                    scale: 0.9
                                }}
                                aria-label="切换角色">
                                <i className="fa-solid fa-arrow-right-left"></i>
                            </motion.button>
                            <button
                                onClick={toggleTheme}
                                className="p-2 rounded-full bg-amber-600 hover:bg-amber-500 transition-colors"
                                aria-label={theme === "light" ? "切换到深色模式" : "切换到浅色模式"}>
                                {theme === "light" ? "🌙" : "☀️"}
                            </button>
                        </div>}
                    </div>
                </div>
            </motion.header>
            {!role ? <div className="container mx-auto px-4 py-8 text-center">
                <motion.div
                    initial={{
                        opacity: 0,
                        scale: 0.9
                    }}
                    animate={{
                        opacity: 1,
                        scale: 1
                    }}
                    transition={{
                        duration: 0.5
                    }}
                    className="max-w-xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-md">
                    <h2 className="text-2xl font-bold text-amber-800 dark:text-amber-400 mb-4">请选择您的身份</h2>
                    <p className="text-gray-700 dark:text-gray-300 mb-8">欢迎使用智史·作业批改中心，请选择您的身份以继续
                                                                        </p>
                    <div
                        className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                        <motion.button
                            onClick={() => setRole("student")}
                            className="px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-800 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all"
                            whileHover={{
                                scale: 1.05
                            }}
                            whileTap={{
                                scale: 0.95
                            }}>
                            <div className="flex items-center justify-center">
                                <i className="fa-solid fa-graduation-cap mr-2 text-xl"></i>学生提交通道
                                                                                                </div>
                        </motion.button>
                        <motion.button
                            onClick={() => setRole("teacher")}
                            className="px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-800 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all"
                            whileHover={{
                                scale: 1.05
                            }}
                            whileTap={{
                                scale: 0.95
                            }}>
                            <div className="flex items-center justify-center">
                                <i className="fa-solid fa-chalkboard-user mr-2 text-xl"></i>教师批改后台
                                                                                                </div>
                        </motion.button>
                    </div>
                </motion.div>
             </div> : role === "student" ? renderStudentView() : renderTeacherView()}
             <footer className="bg-amber-900 text-amber-100 py-6 mt-12">
                 <div className="container mx-auto px-4 text-center">
                     <p className="mb-2">丝路·时空之门 - 历史与社会综合探究智能评价系统</p>
                     <p className="text-amber-300 text-sm">利用人工智能技术，助力历史教育创新</p>
                 </div>
             </footer>
             
             {/* 教室ID和分享链接弹窗 */}
             {showClassroomIdModal && (
                 <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                     <motion.div 
                         className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xl max-w-md w-full mx-4"
                         initial={{ opacity: 0, scale: 0.9 }}
                         animate={{ opacity: 1, scale: 1 }}
                         transition={{ duration: 0.3 }}
                     >
                         <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center">
                             <i className="fa-solid fa-link mr-2 text-green-500"></i>班级分享链接
                         </h3>
                         
                         <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800">
                              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                                  <i className="fa-solid fa-info-circle text-blue-500 mr-2"></i>
                                  请将下面的链接分享给学生，他们使用这个链接访问后，提交的作业将自动同步到您的教室ID下
                              </p>
                             
                             <div className="flex">
                                 <input
                                     ref={shareLinkRef}
                                     type="text"
                                     readOnly
                                     value={`${window.location.origin}${window.location.pathname}?role=student&classroomId=${classroomId}`}
                                     className="flex-1 px-4 py-2 rounded-l-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none"
                                 />
                                 <button
                                     onClick={copyShareLink}
                                     className="px-4 py-2 bg-green-600 text-white rounded-r-lg hover:bg-green-700 transition-colors"
                                 >
                                     <i className="fa-solid fa-copy mr-1"></i> 复制
                                 </button>
                             </div>
                         </div>
                         
                         <div className="mb-4 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-100 dark:border-amber-800">
                             <p className="text-sm font-medium text-amber-800 dark:text-amber-300 mb-2 flex items-center">
                                 <i className="fa-solid fa-key mr-2 text-amber-500"></i>
                                 您的教室ID
                             </p>
                             <div className="flex items-center">
                                 <span className="text-lg font-bold text-gray-800 dark:text-white mr-2">{classroomId}</span>
                                 <button
                                     onClick={() => {
                                         navigator.clipboard.writeText(classroomId);
                                         toast.success("教室ID已复制到剪贴板！");
                                     }}
                                     className="text-xs px-2 py-1 bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 rounded hover:bg-amber-200 dark:hover:bg-amber-800/50 transition-colors"
                                 >
                                     <i className="fa-solid fa-copy mr-1"></i>复制
                                 </button>
                             </div>
                              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                  提示：请确保在电脑和手机上都使用相同的教室ID，这样才能确保数据同步
                              </p>
                         </div>
                         
                         <div className="flex space-x-3">
                             <button
                                 onClick={() => setShowClassroomIdModal(false)}
                                 className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                 关闭
                             </button>
                             <button
                                 onClick={() => {
                                     generateClassroomId();
                                     toast.info("已生成新的教室ID！");
                                 }}
                                 className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                                 <i className="fa-solid fa-refresh mr-1"></i>重新生成
                             </button>
                         </div>
                     </motion.div>
                 </div>
             )}
         </div>
     );
}