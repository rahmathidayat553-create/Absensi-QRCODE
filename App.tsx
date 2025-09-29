
import React, { useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { Scanner } from './components/Scanner';
import { Login } from './components/Login';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Teacher, Schedule, AttendanceRecord } from './types';
import { CameraIcon, Cog8ToothIcon, ArrowLeftOnRectangleIcon } from './components/icons';

type View = 'scanner' | 'admin';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [view, setView] = useState<View>('scanner');
  const [teachers, setTeachers] = useLocalStorage<Teacher[]>('teachers', [
    {
      id: 'd8f8b8e0-2b9f-4e0c-8e4a-5d6f8b9c0a1b',
      name: 'Guru Contoh',
      subject: 'Pelajaran Uji',
    }
  ]);
  const [schedules, setSchedules] = useLocalStorage<Schedule[]>('schedules', []);
  const [attendanceRecords, setAttendanceRecords] = useLocalStorage<AttendanceRecord[]>('attendanceRecords', []);

  const handleLogin = (user: string, pass: string) => {
    if (user === 'admin' && pass === 'admin') {
      setIsAuthenticated(true);
      setLoginError(null);
    } else {
      setLoginError('Nama pengguna atau kata sandi salah.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const addTeacher = (teacher: Omit<Teacher, 'id'>) => {
    const newTeacher: Teacher = { ...teacher, id: crypto.randomUUID() };
    setTeachers([...teachers, newTeacher]);
  };

  const addSchedule = (schedule: Schedule) => {
    setSchedules([...schedules, schedule]);
  };

  const deleteSchedule = (name: string) => {
    setSchedules(schedules.filter(s => s.name !== name));
  };

  const addAttendanceRecord = (record: AttendanceRecord) => {
    setAttendanceRecords([...attendanceRecords, record]);
  };
  
  const deleteTeacher = (id: string) => {
    setTeachers(teachers.filter(t => t.id !== id));
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} error={loginError} />;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
      <header className="bg-gray-800 shadow-md">
        <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
          <h1 className="text-xl font-bold text-teal-400">Absensi Guru</h1>
          <div className="flex space-x-2">
            <button
              onClick={() => setView('scanner')}
              className={`p-2 rounded-full transition-colors duration-300 ${view === 'scanner' ? 'bg-teal-500 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
              aria-label="Tampilan Pemindai"
            >
              <CameraIcon />
            </button>
            <button
              onClick={() => setView('admin')}
              className={`p-2 rounded-full transition-colors duration-300 ${view === 'admin' ? 'bg-teal-500 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
              aria-label="Panel Admin"
            >
              <Cog8ToothIcon />
            </button>
             <button
              onClick={handleLogout}
              className="p-2 rounded-full bg-gray-700 hover:bg-red-600 transition-colors duration-300"
              aria-label="Logout"
            >
              <ArrowLeftOnRectangleIcon />
            </button>
          </div>
        </nav>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-6">
        {view === 'scanner' && (
          <Scanner 
            teachers={teachers} 
            schedules={schedules} 
            attendanceRecords={attendanceRecords}
            addAttendanceRecord={addAttendanceRecord} 
          />
        )}
        {view === 'admin' && (
          <AdminPanel
            teachers={teachers}
            addTeacher={addTeacher}
            deleteTeacher={deleteTeacher}
            schedules={schedules}
            addSchedule={addSchedule}
            deleteSchedule={deleteSchedule}
            attendanceRecords={attendanceRecords}
          />
        )}
      </main>

      <footer className="bg-gray-800 text-center py-4 text-sm text-gray-400">
        <p>&copy; {new Date().getFullYear()} Sistem Absensi Guru. Hak cipta dilindungi undang-undang.</p>
      </footer>
    </div>
  );
};

export default App;