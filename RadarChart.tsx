import React from 'react';
import { 
  RadarChart as RechartsRadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  ResponsiveContainer,
  Tooltip
} from 'recharts';

interface RadarChartProps {
  scores: {
    materialism?: number;
    spacetime?: number;
    evidence?: number;
    interpretation?: number;
    patriotism?: number;
  };
  width?: number;
  height?: number;
}

export const RadarChart: React.FC<RadarChartProps> = ({ 
  scores, 
  width = 400, 
  height = 300 
}) => {
  // 确保分数存在，默认为3分
  const materialism = scores.materialism || 3;
  const spacetime = scores.spacetime || 3;
  const evidence = scores.evidence || 3;
  const interpretation = scores.interpretation || 3;
  const patriotism = scores.patriotism || 3;

  // 雷达图数据
  const data = [
    { subject: '唯物史观', A: materialism, fullMark: 5 },
    { subject: '时空观念', A: spacetime, fullMark: 5 },
    { subject: '史料实证', A: evidence, fullMark: 5 },
    { subject: '历史解释', A: interpretation, fullMark: 5 },
    { subject: '家国情怀', A: patriotism, fullMark: 5 },
  ];

  // 自定义提示框内容
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
          <p className="font-medium text-gray-800 dark:text-white">{`${payload[0].name}: ${payload[0].value}分`}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">满分5分</p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsRadarChart outerRadius="70%" data={data}>
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis 
          dataKey="subject" 
          tick={{ fill: '#64748b', fontSize: 12 }} 
          tickLine={false}
        />
        <PolarRadiusAxis 
          angle={30} 
          domain={[0, 5]} 
          tick={{ fill: '#94a3b8', fontSize: 10 }} 
          axisLine={false}
          tickLine={false}
        />
        <Radar
          name="素养得分"
          dataKey="A"
          stroke="#1E88E5"
          fill="#1E88E5"
          fillOpacity={0.6}
        />
        <Tooltip content={<CustomTooltip />} />
      </RechartsRadarChart>
    </ResponsiveContainer>
  );
};