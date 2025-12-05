import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  value: string | null;
  onChange: (value: string | null) => void;
  accept?: string;
  label: string;
  maxSize?: number;
  previewWidth?: number;
  showMobileTips?: boolean;
  disabled?: boolean;
}

// 移动端极速版图片上传组件 - 极简处理流程确保稳定性
export function ImageUploader({
  value,
  onChange,
  accept = "image/*",
  label,
   maxSize = 15 * 1024 * 1024, // 适当放宽移动端图片大小限制到15MB，以适应现代手机拍摄的照片
  previewWidth = 200,
  showMobileTips = true, // 默认显示移动端提示
  disabled = false
}: ImageUploaderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>(''); // 显示当前处理步骤

  // 检查是否在移动设备上运行
  const isMobile = useCallback(() => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }, []);

  // 超级简化版图片处理函数 - 确保移动端上传成功率
  const handleFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      // 最低限度的文件类型检查
      if (!file.type.startsWith('image/')) {
        reject(new Error('请上传图片文件'));
        return;
      }

      // 宽松的文件大小检查
      if (file.size > maxSize) {
        reject(new Error(`文件大小不能超过 ${maxSize / (1024 * 1024)}MB`));
        return;
      }

      // HEIC格式特别处理
      const isHEIC = file.name.toLowerCase().endsWith('.heic') || 
                    file.name.toLowerCase().endsWith('.heif');
      
      if (isHEIC) {
        toast.warning('检测到HEIC格式图片，建议转为JPG再上传');
      }

      const reader = new FileReader();
      
      // 最长超时设置
      const timeoutId = setTimeout(() => {
        reject(new Error('上传超时，请重试'));
      }, 60000); // 1分钟超时

      reader.onload = (e) => {
        clearTimeout(timeoutId);
        
        // 直接返回结果，不做任何处理
        if (e.target?.result) {
          resolve(e.target.result as string);
        } else {
          reject(new Error('无法读取图片内容'));
        }
      };
      
      reader.onerror = () => {
        clearTimeout(timeoutId);
        reject(new Error('读取文件失败，请重试'));
      };
      
      reader.readAsDataURL(file);
    });
  };

  // 主文件处理函数 - 简化重试机制
  const handleFileChange = async (file: File) => {
    // 显示处理中状态
    setIsLoading(true);
    setProcessingStep('开始处理图片...');
    
    // 在移动设备上显示更明确的提示
    if (isMobile()) {
      toast.info('图片上传中，请不要关闭页面...', { duration: 0 });
    }
    
     // 简化重试逻辑，避免在移动端过于复杂的处理
     try {
       setProcessingStep('处理中...');
       
       // 处理文件
       const imageData = await handleFile(file);
       
       // 保存结果
       onChange(imageData);
       
       // 成功提示
       toast.dismiss(); // 清除之前的提示
       toast.success('✅ 图片上传成功');
     } catch (error) {
       const errorMessage = error instanceof Error ? error.message : '未知错误';
       
       toast.dismiss();
       toast.error(`❌ 图片上传失败：${errorMessage}`);
       
       // 根据错误类型提供更具体的建议
       if (errorMessage.includes('Canvas')) {
         toast.info('建议：请尝试使用其他浏览器，或先将图片通过微信发送给自己再上传');
       } else if (errorMessage.includes('超时')) {
         toast.info('建议：网络连接不稳定，请检查网络或上传更小的图片');
       } else if (errorMessage.includes('HEIC')) {
         toast.info('iPhone用户提示：请先将照片转换为JPG格式，或直接上传截图');
       } else if (errorMessage.includes('读取')) {
         toast.info('建议：请检查文件是否损坏，或尝试上传其他图片');
       } else {
         toast.info('建议：如反复失败，请尝试先将图片保存到相册，再从相册选择上传');
       }
       
       console.error('图片上传错误:', error);
     }
    
    // 重置状态
    setIsLoading(false);
    setProcessingStep('');
  };

  // 超级简化的文件选择触发函数
  const handleClick = () => {
    // 创建新的input，避免复用问题
    const input = document.createElement('input');
    input.type = 'file';
    
    // 完全不限制格式，最大化兼容性
    input.accept = '';
    
    // 移动设备上不设置capture，让用户可以选择来源
    // 这是解决"只有拍摄图片选项"问题的关键
    
    // 监听文件选择
    input.onchange = (e) => {
      if (e.target instanceof HTMLInputElement && e.target.files && e.target.files[0]) {
        handleFileChange(e.target.files[0]);
      }
    };
    
    // 简单触发点击
    setTimeout(() => {
      try {
        input.click();
      } catch (error) {
        toast.error('无法打开文件选择器，请重试');
      }
    }, 0);
  };

  // 移除图片
  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
  };

  // 移动端优化：为触摸设备添加更大的点击区域和更好的交互体验
  const buttonTouchClass = "min-h-[48px] touch-action-manipulation active:scale-97 transition-transform duration-150";

   return (
    <div 
      className={`border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-all ${
        disabled
          ? 'border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800/50'
          : 'border-gray-300 dark:border-gray-600 hover:border-amber-500 dark:hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-gray-700/30'
      } ${buttonTouchClass}`}
      onClick={disabled ? undefined : handleClick}
      role="button"
      aria-label={label}
    >
      {value ? (
        <div className="relative inline-block">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center w-full h-[150px]">
              <i className="fa-solid fa-spinner fa-spin text-4xl text-amber-500"></i>
              <span className="ml-2 mt-1">{processingStep || '处理中...'}</span>
            </div>
          ) : (
            <>
              <motion.img 
                src={value} 
                alt="预览" 
                className="rounded-lg max-w-full h-auto shadow-sm"
                style={{ maxWidth: previewWidth }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              />
              <motion.button
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors shadow-md"
                onClick={handleRemove}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                aria-label="移除图片"
              >
                <i className="fa-solid fa-times"></i>
              </motion.button>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">点击更换图片</p>
            </>
          )}
        </div>
      ) : (
        <motion.div 
          className="space-y-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-8">
              <i className="fa-solid fa-spinner fa-spin text-4xl text-amber-500 mb-2"></i>
              <p className="text-gray-700 dark:text-gray-300">{processingStep || '正在处理图片...'}</p>
            </div>
          ) : (
            <>
              <motion.div
                initial={{ scale: 1 }}
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <i className="fa-solid fa-cloud-arrow-up text-4xl text-amber-500 mb-2"></i>
              </motion.div>
              <p className="text-gray-700 dark:text-gray-300 font-medium">{label}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                支持多种图片格式，最大 {maxSize / (1024 * 1024)}MB
              </p>
              
              {showMobileTips && (
                <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-xs text-blue-700 dark:text-blue-300 space-y-2 border border-blue-100 dark:border-blue-800">
                  <div className="flex items-start">
                    <i className="fa-solid fa-info-circle mr-1 mt-0.5 text-blue-500"></i>
                    <span>点击后可选择<span className="font-semibold">拍照</span>或<span className="font-semibold">从相册选择</span></span>
                  </div>
                  <div className="flex items-start">
                    <i className="fa-solid fa-exclamation-circle mr-1 mt-0.5 text-amber-500"></i>
                    <span>iPhone用户推荐使用<span className="font-semibold">截图功能</span>上传</span>
                  </div>
                  <div className="flex items-start">
                    <i className="fa-solid fa-lightbulb mr-1 mt-0.5 text-yellow-500"></i>
                    <span>图片较大时，建议先通过社交软件发送（自动压缩）</span>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      )}
    </div>
  );
}

// 保留原有的 Empty 组件，以防其他地方使用
export function Empty() {
  return (
    <div className="flex h-full items-center justify-center" onClick={() => toast('Coming soon')}>Empty</div>
  );
}