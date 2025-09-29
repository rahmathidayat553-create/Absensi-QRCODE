import React, { useState, useRef, useEffect, useCallback } from 'react';
import jsQR from 'jsqr';
import type { Teacher, Schedule, AttendanceRecord } from '../types';
import { CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon, XCircleIcon, CameraIcon } from './icons';

interface ScannerProps {
  teachers: Teacher[];
  schedules: Schedule[];
  attendanceRecords: AttendanceRecord[];
  addAttendanceRecord: (record: AttendanceRecord) => void;
}

type Message = {
  text: string;
  type: 'success' | 'error' | 'info' | 'warning';
};

type ScanStatus = 'scanning' | 'success' | 'error' | 'warning' | 'info';

const MessageDisplay: React.FC<{ message: Message }> = ({ message }) => {
  const baseClasses = 'p-4 rounded-lg flex items-center space-x-3 transition-opacity duration-300';
  const typeClasses = {
    success: 'bg-green-800 border border-green-600 text-green-100',
    error: 'bg-red-800 border border-red-600 text-red-100',
    info: 'bg-blue-800 border border-blue-600 text-blue-100',
    warning: 'bg-yellow-800 border border-yellow-600 text-yellow-100',
  };
  const Icon = {
    success: <CheckCircleIcon />,
    error: <XCircleIcon />,
    info: <InformationCircleIcon />,
    warning: <ExclamationTriangleIcon />,
  }[message.type];

  return (
    <div className={`${baseClasses} ${typeClasses[message.type]}`}>
      {Icon}
      <span className="font-medium">{message.text}</span>
    </div>
  );
};

export const Scanner: React.FC<ScannerProps> = ({ teachers, schedules, attendanceRecords, addAttendanceRecord }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const [scanStatus, setScanStatus] = useState<ScanStatus>('scanning');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopScan = useCallback(() => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
      animationFrameId.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  }, []);

  const handleScan = useCallback((code: string) => {
    // Pause the video to give clear feedback that the scan is complete
    videoRef.current?.pause();

    const teacher = teachers.find(t => t.id === code);
    if (!teacher) {
      setScanStatus('error');
      setMessage({ text: 'Error: Guru tidak ditemukan.', type: 'error' });
      setTimeout(stopScan, 2500);
      return;
    }

    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5);
    const currentDate = now.toISOString().slice(0, 10);

    const activeSchedule = schedules.find(s => currentTime >= s.startTime && currentTime <= s.endTime);
    if (!activeSchedule) {
      setScanStatus('warning');
      setMessage({ text: 'Tidak ada jadwal absensi yang aktif saat ini.', type: 'warning' });
      setTimeout(stopScan, 3000);
      return;
    }

    const hasAlreadyCheckedIn = attendanceRecords.some(
      record => record.teacherId === teacher.id && record.scheduleName === activeSchedule.name && record.date === currentDate
    );

    if (hasAlreadyCheckedIn) {
      setScanStatus('info');
      setMessage({ text: `${teacher.name} sudah absen untuk sesi ${activeSchedule.name}.`, type: 'info' });
      setTimeout(stopScan, 3000);
      return;
    }

    const newRecord: AttendanceRecord = {
      teacherId: teacher.id,
      teacherName: teacher.name,
      scheduleName: activeSchedule.name,
      timestamp: now.toISOString(),
      date: currentDate,
    };
    addAttendanceRecord(newRecord);
    setScanStatus('success');
    setMessage({ text: `Sukses! Absensi ${teacher.name} untuk sesi ${activeSchedule.name} berhasil dicatat.`, type: 'success' });
    setTimeout(stopScan, 2000);
  }, [addAttendanceRecord, attendanceRecords, schedules, stopScan, teachers]);

  const tick = useCallback(() => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        canvas.height = video.videoHeight;
        canvas.width = video.videoWidth;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "dontInvert",
        });

        if (code) {
          // Found a code, stop the tick loop and handle it.
          handleScan(code.data);
        } else {
          // No code found, continue ticking.
          animationFrameId.current = requestAnimationFrame(tick);
        }
      }
    } else {
       animationFrameId.current = requestAnimationFrame(tick);
    }
  }, [handleScan]);

  const startScan = async () => {
    setMessage(null);
    setScanStatus('scanning');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute("playsinline", "true");
        await videoRef.current.play();
        setIsScanning(true);
        animationFrameId.current = requestAnimationFrame(tick);
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      setMessage({ text: 'Akses kamera ditolak. Mohon izinkan akses kamera.', type: 'error' });
    }
  };
  
  useEffect(() => {
    return () => {
      stopScan();
    };
  }, [stopScan]);

  const statusBorders: Record<ScanStatus, string> = {
    scanning: 'border-teal-500',
    success: 'border-green-500',
    error: 'border-red-500',
    warning: 'border-yellow-500',
    info: 'border-blue-500',
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-6 bg-gray-800 p-8 rounded-lg shadow-2xl">
      <h2 className="text-3xl font-bold text-teal-400">Pindai Barcode Guru</h2>
      <div className="w-full max-w-md space-y-4">
        {message && <MessageDisplay message={message} />}
        {!isScanning ? (
          <button
            onClick={startScan}
            className="w-full flex items-center justify-center space-x-3 bg-teal-500 hover:bg-teal-600 text-white font-bold py-4 px-6 rounded-lg transition-transform transform hover:scale-105 duration-300 shadow-lg"
          >
            <CameraIcon />
            <span>Mulai Pindai Kamera</span>
          </button>
        ) : (
           <button
            onClick={stopScan}
            className="w-full flex items-center justify-center space-x-3 bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 duration-300 shadow-lg"
          >
            <XCircleIcon />
            <span>Hentikan Pindai</span>
          </button>
        )}
      </div>

      {isScanning && (
        <div className={`relative w-full max-w-md aspect-square rounded-lg overflow-hidden border-4 shadow-lg mt-4 transition-colors duration-300 ${statusBorders[scanStatus]}`}>
          <video ref={videoRef} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
            <div className="w-2/3 h-2/3 border-4 border-dashed border-gray-100 rounded-lg opacity-75" />
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}
    </div>
  );
};