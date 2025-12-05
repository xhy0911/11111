import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { RadarChart } from "./RadarChart";

interface GradedSubmissionProps {
    submission: any;
    updateSubmission: (id: string, updates: any) => void;
    deleteSubmission: (id: string) => void;
}

export function GradedSubmission({ submission, updateSubmission, deleteSubmission }: GradedSubmissionProps) {
    const sub = submission;
    const res = sub.aiResult;

    // 用于教师评价的状态 - 现在在组件顶层正确调用
    const [teacherComments, setTeacherComments] = useState(res.teacher_comments || "");
    const [improvementSuggestions, setImprovementSuggestions] = useState(res.improvement_suggestions || "");
    const [strengths, setStrengths] = useState(res.strengths || "");
    const [isEditing, setIsEditing] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    // 保存教师评价
    const saveTeacherEvaluation = () => {
        updateSubmission(sub.id, {
            aiResult: {
                ...res,
                teacher_comments: teacherComments,
                improvement_suggestions: improvementSuggestions,
                strengths: strengths
            }
        });
        setIsEditing(false);
        toast.success("评价已保存！");
    };

    // 删除作业
    const handleDeleteSubmission = () => {
        deleteSubmission(sub.id);
        setShowDeleteConfirm(false);
        toast.success("作业已删除！");
    };

    // 无效内容处理
    if (!res.is_valid) {
        return (
            <motion.div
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
                <div
                    className="p-6 border-b border-amber-200 dark:border-amber-800/30 bg-amber-50 dark:bg-amber-900/10">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white">{sub.name}</h3>
                            <p className="text-gray-500 dark:text-gray-400">{sub.site}| {sub.time}</p>
                        </div>
                        <div className="flex space-x-2">
                            <button
                                onClick={() => setShowDeleteConfirm(true)}
                                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-gray-700 rounded-full transition-colors"
                                aria-label="删除作业">
                                <i className="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <div className="p-6">
                    <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg mb-4">
                        <p
                            className="text-amber-800 dark:text-amber-300 font-medium flex items-start">
                            <i className="fa-solid fa-lightbulb mr-2 mt-0.5"></i>
                            <span>💡 <strong>助教提示</strong>：{res.rejection_reason}</span>
                        </p>
                    </div>
                    <div className="mb-4">
                        <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">识别线索</p>
                        <p className="text-gray-700 dark:text-gray-300">{res.features}</p>
                    </div>
                    {sub.imgPath && <div className="mb-4">
                        <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">学生上传图片</p>
                        <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-center">
                            <img
                                src={sub.imgPath}
                                alt="学生上传"
                                className="max-h-[150px] max-w-full object-contain rounded mx-auto" />
                        </div>
                    </div>}
                    
                    {/* 教师评价区域 */}
                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <h4 className="font-bold text-blue-800 dark:text-blue-300 mb-3 flex items-center">
                            <i className="fa-solid fa-comments mr-2"></i>教师评价
                        </h4>
                        
                        {isEditing ? (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 mb-2">总体评价</label>
                                    <textarea
                                        value={teacherComments}
                                        onChange={(e) => setTeacherComments(e.target.value)}
                                        placeholder="输入您对学生作业的总体评价..."
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 mb-2">改进建议</label>
                                    <textarea
                                        value={improvementSuggestions}
                                        onChange={(e) => setImprovementSuggestions(e.target.value)}
                                        placeholder="输入您对学生的具体改进建议..."
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                                    />
                                </div>
                                <div className="flex space-x-3">
                                    <button
                                        onClick={saveTeacherEvaluation}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex-1">
                                        保存评价
                                    </button>
                                    <button
                                        onClick={() => {
                                            setIsEditing(false);
                                            setTeacherComments(res.teacher_comments || "");
                                            setImprovementSuggestions(res.improvement_suggestions || "");
                                            setStrengths(res.strengths || "");
                                        }}
                                        className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                                        取消
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                {teacherComments || improvementSuggestions ? (
                                    <>
                                        {teacherComments && (
                                            <div className="mb-3">
                                                <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">总体评价:</p>
                                                <p className="text-gray-700 dark:text-gray-300">{teacherComments}</p>
                                            </div>
                                        )}
                                        {improvementSuggestions && (
                                            <div className="mb-3">
                                                <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">改进建议:</p>
                                                <p className="text-gray-700 dark:text-gray-300">{improvementSuggestions}</p>
                                            </div>
                                        )}
                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                            编辑评价
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                        添加教师评价
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                    
                    <div className="mt-4">
                        <details className="bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden">
                            <summary
                                className="p-4 cursor-pointer font-medium text-gray-700 dark:text-gray-300">查看学生原文
                            </summary>
                            <div className="p-4 pt-0 border-t border-gray-200 dark:border-gray-600">
                                <pre className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                                    {sub.text}
                                </pre>
                            </div>
                        </details>
                    </div>
                </div>
                
                {/* 删除确认对话框 */}
                {showDeleteConfirm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">确认删除</h3>
                            <p className="text-gray-700 dark:text-gray-300 mb-6">
                                您确定要删除{sub.name}的作业吗？此操作无法撤销。
                            </p>
                            <div className="flex space-x-3">
                                <button
                                    onClick={handleDeleteSubmission}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex-1">
                                    确认删除
                                </button>
                                <button
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                                    取消
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </motion.div>
        );
    }

    // 评分颜色映射
    const colorMap = {
        "A": "green",
        "B": "blue",
        "C": "orange",
        "D": "red"
    };

    const color = colorMap[res.grade as keyof typeof colorMap] || "grey";

    return (
        <motion.div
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
                    <div className="flex items-center space-x-3">
                        <div className={`grade-${res.grade}`}>
                            {res.grade}级
                        </div>
                        <button
                            onClick={() => setShowDeleteConfirm(true)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-gray-700 rounded-full transition-colors"
                            aria-label="删除作业">
                            <i className="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div className="p-6">
                {/* 核心素养雷达图和详细评价区域 */}
                {res.scores && res.detailed_review ? (
                    <>
                        {/* 第一行：雷达图和评价标题 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <div className="md:col-span-1">
                                <h4 className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-4">📊 历史核心素养雷达图</h4>
                                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                                    <RadarChart 
                                        scores={res.scores} 
                                        height={300}
                                    />
                                    <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-2">👈 学生历史核心素养模型</p>
                                </div>
                            </div>
                            
                            <div className="md:col-span-2">
                                <h4 className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-2">
                                    {res.comment_title || "评价分析报告"}
                                </h4>
                                <p className="text-xl font-bold mb-4">综合等级：{res.grade}</p>
                                
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-4">
                                    <h5 className="font-bold text-blue-800 dark:text-blue-300 mb-2 flex items-center">
                                        <i className="fa-solid fa-file-circle-info mr-2"></i>导师综述
                                    </h5>
                                    <p className="text-gray-700 dark:text-gray-300">{res.detailed_review.summary}</p>
                                </div>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                                        <h5 className="font-bold text-green-800 dark:text-green-300 mb-2 flex items-center">
                                            <i className="fa-solid fa-star mr-2"></i>亮点剖析
                                        </h5>
                                        <div className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                                            {res.detailed_review.strengths}
                                        </div>
                                    </div>
                                    
                                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg">
                                        <h5 className="font-bold text-amber-800 dark:text-amber-300 mb-2 flex items-center">
                                            <i className="fa-solid fa-wrench mr-2"></i>失分诊断
                                        </h5>
                                        <div className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                                            {res.detailed_review.weaknesses}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* 第二行：进阶建议 */}
                        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg mb-6">
                            <h5 className="font-bold text-purple-800 dark:text-purple-300 mb-2 flex items-center">
                                <i className="fa-solid fa-rocket mr-2"></i>进阶行动指南
                            </h5>
                            <p className="text-gray-700 dark:text-gray-300">{res.detailed_review.advice}</p>
                        </div>
                    </>
                ) : (
                    // 原始布局（用于不包含核心素养评分的情况）
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <div className="mb-6">
                                <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">⚖️ 判词：</p>
                                <p className="text-gray-700 dark:text-gray-300">{res.verdict}</p>
                            </div>
                            <div className="mb-6">
                                <details className="bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden">
                                    <summary
                                        className="p-4 cursor-pointer font-medium text-gray-700 dark:text-gray-300">查看详细分析
                                    </summary>
                                    <div className="p-4 pt-0 border-t border-gray-200 dark:border-gray-600">
                                        <p className="text-gray-700 dark:text-gray-300">{res.details}</p>
                                    </div>
                                </details>
                            </div>
                        </div>
                        <div>
                            <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">🧠 识别特征</p>
                            <div className="space-y-2 mb-4">
                                <p className="text-sm"><span className="text-blue-500">•</span>视觉: {res.features}</p>
                                <p className="text-sm"><span className="text-green-500">•</span>关键词: {res.keywords}</p>
                            </div>
                        </div>
                    </div>
                )}
                
                {/* 学生上传证据图 */}
                <div className="mb-6">
                    <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">学生上传证据图</p>
                    <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-center">
                        {sub.imgPath ? <img
                            src={sub.imgPath}
                            alt="学生上传"
                            className="max-h-[200px] max-w-full object-contain rounded mx-auto" /> : <>
                            <i className="fa-solid fa-image text-3xl text-gray-400 mb-2"></i>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">无图片</p>
                        </>}
                    </div>
                </div>
                
                {/* 教师评价区域 */}
                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <h4 className="font-bold text-blue-800 dark:text-blue-300 mb-3 flex items-center">
                        <i className="fa-solid fa-comments mr-2"></i>教师评价
                    </h4>
                      
                    {isEditing ? (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-gray-700 dark:text-gray-300 mb-2">总体评价</label>
                                <textarea
                                    value={teacherComments}
                                    onChange={(e) => setTeacherComments(e.target.value)}
                                    placeholder="输入您对学生作业的总体评价..."
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 dark:text-gray-300 mb-2">优点</label>
                                <textarea
                                    value={strengths}
                                    onChange={(e) => setStrengths(e.target.value)}
                                    placeholder="指出学生作业中的亮点和优点..."
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 dark:text-gray-300 mb-2">改进建议</label>
                                <textarea
                                    value={improvementSuggestions}
                                    onChange={(e) => setImprovementSuggestions(e.target.value)}
                                    placeholder="输入您对学生的具体改进建议..."
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                                />
                            </div>
                            <div className="flex space-x-3">
                                <button
                                    onClick={saveTeacherEvaluation}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex-1">
                                    保存评价
                                </button>
                                <button
                                    onClick={() => {
                                        setIsEditing(false);
                                        setTeacherComments(res.teacher_comments || "");
                                        setImprovementSuggestions(res.improvement_suggestions || "");
                                        setStrengths(res.strengths || "");
                                    }}
                                    className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                                    取消
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            {teacherComments || strengths || improvementSuggestions ? (
                                <>
                                    {teacherComments && (
                                        <div className="mb-3">
                                            <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">总体评价:</p>
                                            <p className="text-gray-700 dark:text-gray-300">{teacherComments}</p>
                                        </div>
                                    )}
                                    {strengths && (
                                        <div className="mb-3">
                                            <p className="font-medium text-green-600 dark:text-green-400 mb-1">优点:</p>
                                            <p className="text-gray-700 dark:text-gray-300">{strengths}</p>
                                        </div>
                                    )}
                                    {improvementSuggestions && (
                                        <div className="mb-3">
                                            <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">改进建议:</p>
                                            <p className="text-gray-700 dark:text-gray-300">{improvementSuggestions}</p>
                                        </div>
                                    )}
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                        编辑评价
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                    添加教师评价
                                </button>
                            )}
                        </>
                    )}
                </div>
                
                <div className="mt-6">
                    <details className="bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden">
                        <summary
                            className="p-4 cursor-pointer font-medium text-gray-700 dark:text-gray-300">查看学生原文
                        </summary>
                        <div className="p-4 pt-0 border-t border-gray-200 dark:border-gray-600">
                            <pre className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                                {sub.text}
                            </pre>
                        </div>
                    </details>
                </div>
            </div>
            
            {/* 删除确认对话框 */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">确认删除</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-6">
                            您确定要删除{sub.name}的作业吗？此操作无法撤销。
                        </p>
                        <div className="flex space-x-3">
                            <button
                                onClick={handleDeleteSubmission}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex-1">
                                确认删除
                            </button>
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                                取消
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
    );
}