
export interface Teacher {
  id: string;
  name: string;
  subject: string;
}

export interface Schedule {
  name: string;
  startTime: string;
  endTime: string;
}

export interface AttendanceRecord {
  teacherId: string;
  teacherName: string;
  scheduleName: string;
  timestamp: string;
  date: string;
}
