import React, { useState } from 'react';
import type { Schedule } from '../types';
import { ConfirmationModal } from './ConfirmationModal';
import { CalendarPlusIcon, TrashIcon } from './icons';

interface ScheduleManagementProps {
  schedules: Schedule[];
  addSchedule: (schedule: Schedule) => void;
  deleteSchedule: (name: string) => void;
}

export const ScheduleManagement: React.FC<ScheduleManagementProps> = ({ schedules, addSchedule, deleteSchedule }) => {
  const [name, setName] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState('');
  const [scheduleToDelete, setScheduleToDelete] = useState<Schedule | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name && startTime && endTime) {
      if (startTime >= endTime) {
        setError('Waktu selesai harus setelah waktu mulai.');
        return;
      }
      if (schedules.some(s => s.name.toLowerCase() === name.toLowerCase())) {
        setError('Jadwal dengan nama ini sudah ada.');
        return;
      }
      addSchedule({ name, startTime, endTime });
      setName('');
      setStartTime('');
      setEndTime('');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-gray-700 p-6 rounded-lg shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
                <label htmlFor="scheduleName" className="block text-sm font-medium text-gray-300">Nama Jadwal</label>
                <input
                    type="text"
                    id="scheduleName"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-white"
                    placeholder="contoh: Absen Pagi"
                    required
                />
            </div>
            <div>
                <label htmlFor="startTime" className="block text-sm font-medium text-gray-300">Waktu Mulai</label>
                <input
                    type="time"
                    id="startTime"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-white"
                    required
                />
            </div>
            <div>
                <label htmlFor="endTime" className="block text-sm font-medium text-gray-300">Waktu Selesai</label>
                <input
                    type="time"
                    id="endTime"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-white"
                    required
                />
            </div>
            <button type="submit" className="w-full flex items-center justify-center space-x-2 bg-teal-500 hover:bg-teal-600 text-white font-bold py-2.5 px-4 rounded-md transition duration-300">
                <CalendarPlusIcon />
                <span>Tambah Jadwal</span>
            </button>
        </div>
        {error && <p className="text-red-400 mt-2 text-sm">{error}</p>}
      </form>

      <div className="bg-gray-700 p-4 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4 text-gray-200">Jadwal Aktif</h3>
         <ul className="space-y-3">
          {schedules
            .sort((a,b) => a.startTime.localeCompare(b.startTime))
            .map((schedule) => (
            <li key={schedule.name} className="bg-gray-800 p-4 rounded-lg flex justify-between items-center">
              <div>
                <p className="font-semibold text-white">{schedule.name}</p>
                <p className="text-sm text-teal-300">{schedule.startTime} - {schedule.endTime}</p>
              </div>
              <button onClick={() => setScheduleToDelete(schedule)} className="p-2 bg-red-600 hover:bg-red-700 rounded-full text-white transition-colors" aria-label="Hapus Jadwal">
                  <TrashIcon />
              </button>
            </li>
          ))}
        </ul>
        {schedules.length === 0 && <p className="text-center py-4 text-gray-400">Belum ada jadwal yang ditambahkan.</p>}
      </div>
       {scheduleToDelete && (
        <ConfirmationModal
          title="Hapus Jadwal"
          message={
            <>
             Apakah Anda yakin ingin menghapus jadwal "<strong>{scheduleToDelete.name}</strong>"?
            </>
          }
          onConfirm={() => {
            deleteSchedule(scheduleToDelete.name);
            setScheduleToDelete(null);
          }}
          onCancel={() => setScheduleToDelete(null)}
          confirmText="Hapus Jadwal"
        />
      )}
    </div>
  );
};