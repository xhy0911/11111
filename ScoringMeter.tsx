import { motion } from 'framer-motion';

interface ScoringMeterProps {
  label: string;
  value: number;
  color: string;
}

export function ScoringMeter({ label, value, color }: ScoringMeterProps) {
  return (
    <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
      <h4 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">{label}</h4>
      <div className="flex items-end space-x-3 mb-2">
        <motion.div
          className={`h-12 rounded-l-lg bg-gradient-to-r ${color} w-full`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
        <div className="text-lg font-bold text-gray-800 dark:text-white min-w-[40px] text-right">
          {value}
        </div>
      </div>
      <div className="h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
        <motion.div
          className={`h-full bg-gradient-to-r ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
        />
      </div>
    </div>
  );
}