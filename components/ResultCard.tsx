import { motion } from 'framer-motion';

interface ResultCardProps {
  title: string;
  content: string;
  type: 'success' | 'warning' | 'info' | 'error';
}

export function ResultCard({ title, content, type }: ResultCardProps) {
  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          borderColor: 'border-green-500',
          bgColor: 'bg-green-50 dark:bg-green-900/20',
          icon: <i className="fa-solid fa-check-circle text-green-500 mr-2"></i>,
          textColor: 'text-gray-700 dark:text-gray-300'
        };
      case 'warning':
        return {
          borderColor: 'border-amber-500',
          bgColor: 'bg-amber-50 dark:bg-amber-900/20',
          icon: <i className="fa-solid fa-exclamation-triangle text-amber-500 mr-2"></i>,
          textColor: 'text-gray-700 dark:text-gray-300'
        };
      case 'info':
        return {
          borderColor: 'border-blue-500',
          bgColor: 'bg-blue-50 dark:bg-blue-900/20',
          icon: <i className="fa-solid fa-info-circle text-blue-500 mr-2"></i>,
          textColor: 'text-gray-700 dark:text-gray-300'
        };
      case 'error':
        return {
          borderColor: 'border-red-500',
          bgColor: 'bg-red-50 dark:bg-red-900/20',
          icon: <i className="fa-solid fa-times-circle text-red-500 mr-2"></i>,
          textColor: 'text-gray-700 dark:text-gray-300'
        };
      default:
        return {
          borderColor: 'border-gray-300',
          bgColor: 'bg-gray-50 dark:bg-gray-700/50',
          icon: <i className="fa-solid fa-circle text-gray-500 mr-2"></i>,
          textColor: 'text-gray-700 dark:text-gray-300'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <motion.div 
      className={`p-4 rounded-lg ${styles.bgColor} border-l-4 ${styles.borderColor} shadow-sm`}
      initial={{ opacity: 0, x: type === 'success' ? -20 : 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h4 className="font-bold mb-2 flex items-center">
        {styles.icon}
        {title}
      </h4>
      <p className={styles.textColor}>{content}</p>
    </motion.div>
  );
}