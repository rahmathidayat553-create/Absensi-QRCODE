
import React, { useState } from 'react';
import type { Teacher, Schedule, AttendanceRecord } from '../types';
import { TeacherManagement } from './TeacherManagement';
import { ScheduleManagement } from './ScheduleManagement';
import { AttendanceReport } from './AttendanceReport';
import { UserGroupIcon, ClockIcon, DocumentChartBarIcon } from './icons';

interface AdminPanelProps {
  teachers: Teacher[];
  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  deleteTeacher: (id: string) => void;
  schedules: Schedule[];
  addSchedule: (schedule: Schedule) => void;
  deleteSchedule: (name: string) => void;
  attendanceRecords: AttendanceRecord[];
}

type AdminTab = 'teachers' | 'schedules' | 'report';

// Fix: Replaced JSX.Element with React.ReactNode to resolve missing namespace issue and use a more idiomatic type for renderable elements.
const tabs: { id: AdminTab; name: string; icon: React.ReactNode }[] = [
    { id: 'report', name: 'Laporan Absensi', icon: <DocumentChartBarIcon /> },
    { id: 'teachers', name: 'Kelola Guru', icon: <UserGroupIcon /> },
    { id: 'schedules', name: 'Kelola Jadwal', icon: <ClockIcon /> },
];

export const AdminPanel: React.FC<AdminPanelProps> = (props) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('report');

  return (
    <div className="bg-gray-800 p-4 sm:p-6 rounded-lg shadow-2xl">
        <h2 className="text-2xl font-bold text-teal-400 mb-6">Panel Admin</h2>
        <div className="border-b border-gray-700">
            <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`${
                    activeTab === tab.id
                        ? 'border-teal-400 text-teal-300'
                        : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                    } flex items-center space-x-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
                >
                    {tab.icon}
                    <span>{tab.name}</span>
                </button>
                ))}
            </nav>
        </div>

        <div className="mt-6">
            {activeTab === 'teachers' && <TeacherManagement teachers={props.teachers} addTeacher={props.addTeacher} deleteTeacher={props.deleteTeacher} />}
            {activeTab === 'schedules' && <ScheduleManagement schedules={props.schedules} addSchedule={props.addSchedule} deleteSchedule={props.deleteSchedule} />}
            {activeTab === 'report' && <AttendanceReport attendanceRecords={props.attendanceRecords} />}
        </div>
    </div>
  );
};