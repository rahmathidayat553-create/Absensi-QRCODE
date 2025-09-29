
import React, { useState, useMemo } from 'react';
import type { AttendanceRecord } from '../types';

interface AttendanceReportProps {
  attendanceRecords: AttendanceRecord[];
}

export const AttendanceReport: React.FC<AttendanceReportProps> = ({ attendanceRecords }) => {
  const [filterDate, setFilterDate] = useState(new Date().toISOString().slice(0, 10));

  const filteredRecords = useMemo(() => {
    return attendanceRecords
      .filter(record => record.date === filterDate)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [attendanceRecords, filterDate]);

  return (
    <div className="bg-gray-700 p-6 rounded-lg shadow-md space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-xl font-semibold text-gray-200">Log Absensi</h3>
        <div className="flex items-center space-x-2 mt-4 sm:mt-0">
          <label htmlFor="filterDate" className="text-sm font-medium text-gray-300">Saring berdasarkan Tanggal:</label>
          <input
            type="date"
            id="filterDate"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-white sm:text-sm p-2"
          />
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-600">
          <thead className="bg-gray-800">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Nama Guru</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Sesi</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Waktu</th>
            </tr>
          </thead>
          <tbody className="bg-gray-700 divide-y divide-gray-600">
            {filteredRecords.map((record, index) => (
              <tr key={index}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{record.teacherName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{record.scheduleName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{new Date(record.timestamp).toLocaleTimeString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filteredRecords.length === 0 && <p className="text-center py-8 text-gray-400">Tidak ada catatan absensi untuk tanggal {filterDate}.</p>}
    </div>
  );
};