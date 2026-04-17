import { FC } from 'react';

interface SliderProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  color?: string;
  leftLabel?: string;
  rightLabel?: string;
}

export const MoodSlider: FC<SliderProps> = ({ 
  label, value, onChange, color = "bg-primary", leftLabel = "Low", rightLabel = "High" 
}) => {
  return (
    <div className="flex flex-col gap-3 py-2">
      <div className="flex justify-between items-center">
        <label className="font-medium text-[15px]">{label}</label>
        <span className="text-sm font-bold opacity-80 w-8 text-right">{value}</span>
      </div>
      
      <div className="relative h-10 flex items-center group">
        <input 
          type="range" 
          min="0" max="100" 
          value={value} 
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="absolute w-full h-full opacity-0 cursor-pointer z-10"
        />
        {/* Track */}
        <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
          {/* Fill */}
          <div 
            className={`h-full ${color} transition-all duration-150 ease-out`} 
            style={{ width: `${value}%` }}
          />
        </div>
        
        {/* Custom Thumb - visual only */}
        <div 
          className={`absolute h-6 w-6 rounded-full border-2 border-background shadow-md flex items-center justify-center transition-all duration-150 ease-out z-0 bg-white`}
          style={{ 
            left: `calc(${value}% - 12px)`,
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
          }}
        >
          <div className={`w-2 h-2 rounded-full ${color}`} />
        </div>
      </div>
      
      <div className="flex justify-between text-xs text-muted-foreground font-medium px-1">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
};
