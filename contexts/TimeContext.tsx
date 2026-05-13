import React, { createContext, ReactNode, useContext, useState } from 'react';

type TimeRecord = {
  type: 'in' | 'out';
  timestamp: string;
  photoUri?: string;
};

type TimeContextType = {
  records: TimeRecord[];
  addRecord: (record: TimeRecord) => void;
};

const TimeContext = createContext<TimeContextType | undefined>(undefined);

export const TimeProvider = ({ children }: { children: ReactNode }) => {
  const [records, setRecords] = useState<TimeRecord[]>([]);

  const addRecord = (record: TimeRecord) => {
    setRecords((prev) => [record, ...prev]);
  };

  return (
    <TimeContext.Provider value={{ records, addRecord }}>
      {children}
    </TimeContext.Provider>
  );
};

export const useTime = () => {
  const context = useContext(TimeContext);
  if (!context) throw new Error('useTime must be used within TimeProvider');
  return context;
};
