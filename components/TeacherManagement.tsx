import React, { useState } from 'react';
import * as QRCodeReact from 'qrcode.react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { Teacher } from '../types';
import { Modal } from './Modal';
import { ConfirmationModal } from './ConfirmationModal';
import { UserPlusIcon, QrCodeIcon, TrashIcon, PrinterIcon, ArrowDownTrayIcon } from './icons';

// Handle potential module format discrepancies from the CDN.
// Fix: Look for the correct named export 'QRCodeCanvas' as 'QRCode' doesn't exist.
const QRCode = (QRCodeReact as any).QRCodeCanvas || QRCodeReact.default;

interface TeacherManagementProps {
  teachers: Teacher[];
  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  deleteTeacher: (id: string) => void;
}

export const TeacherManagement: React.FC<TeacherManagementProps> = ({ teachers, addTeacher, deleteTeacher }) => {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [teacherToDelete, setTeacherToDelete] = useState<Teacher | null>(null);
  const [isPrintAllModalOpen, setIsPrintAllModalOpen] = useState(false);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && subject) {
      addTeacher({ name, subject });
      setName('');
      setSubject('');
    }
  };

  const handleDownloadSingleQr = () => {
    const input = document.getElementById('printable-qr');
    if (!input || !selectedTeacher) return;

    html2canvas(input, { backgroundColor: '#111827', scale: 2 }).then(canvas => {
      const link = document.createElement('a');
      link.download = `qr-${selectedTeacher.name.replace(/\s+/g, '-').toLowerCase()}.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.95);
      link.click();
    });
  };
  
  const handleDownloadAllAsPdf = () => {
    const input = document.getElementById('printable-all-qrs');
    if (!input) {
      console.error('Printable element not found!');
      return;
    }

    // Use a wrapper to get the correct dimensions
    const contentToCapture = input.querySelector('.qr-grid');
    if (!contentToCapture) return;

    html2canvas(contentToCapture as HTMLElement, { 
      scale: 2, 
      backgroundColor: '#111827',
      useCORS: true
    }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        // A4 size in mm: 210 x 297
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const margin = 10;
        
        const imgProps= pdf.getImageProperties(imgData);
        const imgWidth = pdfWidth - margin * 2;
        const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
        
        let heightLeft = imgHeight;
        let position = margin;

        pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
        heightLeft -= (pdfHeight - margin * 2);

        while (heightLeft > 0) {
            position = -heightLeft - margin;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
            heightLeft -= (pdfHeight - margin * 2);
        }
        
        pdf.save('semua-guru-qr.pdf');
    });
  };


  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-gray-700 p-6 rounded-lg shadow-md grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div className="md:col-span-1">
          <label htmlFor="teacherName" className="block text-sm font-medium text-gray-300">Nama Guru</label>
          <input
            type="text"
            id="teacherName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-white sm:text-sm"
            placeholder="contoh: Budi"
            required
          />
        </div>
        <div className="md:col-span-1">
          <label htmlFor="subject" className="block text-sm font-medium text-gray-300">Mata Pelajaran</label>
          <input
            type="text"
            id="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-1 block w-full bg-gray-800 border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 text-white sm:text-sm"
            placeholder="contoh: Matematika"
            required
          />
        </div>
        <button type="submit" className="w-full md:w-auto flex items-center justify-center space-x-2 bg-teal-500 hover:bg-teal-600 text-white font-bold py-2.5 px-4 rounded-md transition duration-300">
          <UserPlusIcon />
          <span>Tambah Guru</span>
        </button>
      </form>

      <div className="bg-gray-700 p-4 rounded-lg shadow-md">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-200">Daftar Guru</h3>
           {teachers.length > 0 && (
              <button 
                onClick={() => setIsPrintAllModalOpen(true)}
                className="mt-2 sm:mt-0 flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 text-sm"
              >
                <PrinterIcon />
                <span>Cetak Semua Kode QR</span>
              </button>
            )}
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-600">
            <thead className="bg-gray-800">
                <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Nama</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Mata Pelajaran</th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Aksi</th>
                </tr>
            </thead>
            <tbody className="bg-gray-700 divide-y divide-gray-600">
                {teachers.map((teacher) => (
                <tr key={teacher.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{teacher.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{teacher.subject}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium space-x-2">
                        <button onClick={() => setSelectedTeacher(teacher)} className="p-2 bg-blue-600 hover:bg-blue-700 rounded-full text-white transition-colors" aria-label="Tampilkan Kode QR">
                            <QrCodeIcon />
                        </button>
                        <button onClick={() => setTeacherToDelete(teacher)} className="p-2 bg-red-600 hover:bg-red-700 rounded-full text-white transition-colors" aria-label="Hapus Guru">
                            <TrashIcon />
                        </button>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
        {teachers.length === 0 && <p className="text-center py-4 text-gray-400">Belum ada guru yang ditambahkan.</p>}
      </div>

      {selectedTeacher && (
        <Modal title="Kode QR Guru" onClose={() => setSelectedTeacher(null)}>
            <div id="printable-qr" className="flex flex-col items-center justify-center text-center p-4 bg-gray-900">
                <h1 className="text-2xl font-bold mb-2 text-gray-100">{selectedTeacher.name}</h1>
                <p className="text-lg mb-4 text-gray-300">{selectedTeacher.subject}</p>
                <div className="p-4 bg-white rounded-lg inline-block">
                    <QRCode value={selectedTeacher.id} size={256} level="H" />
                </div>
            </div>
            <div className="mt-6 flex justify-center">
                <button onClick={handleDownloadSingleQr} className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition duration-300">
                    <ArrowDownTrayIcon />
                    <span>Unduh JPG</span>
                </button>
            </div>
        </Modal>
      )}

      {isPrintAllModalOpen && (
        <Modal title="Semua Kode QR Guru" onClose={() => setIsPrintAllModalOpen(false)} size="xl">
            <div id="printable-all-qrs" className="max-h-[60vh] overflow-y-auto p-1">
                <div className="qr-grid">
                    {teachers.map((teacher) => (
                    <div key={teacher.id} className="qr-card">
                        <h3>{teacher.name}</h3>
                        <p>{teacher.subject}</p>
                        <div className="qr-code-wrapper">
                            <QRCode value={teacher.id} size={128} level="H" />
                        </div>
                    </div>
                    ))}
                </div>
            </div>
            <div className="mt-6 flex justify-center">
                <button onClick={handleDownloadAllAsPdf} className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition duration-300">
                    <ArrowDownTrayIcon />
                    <span>Unduh PDF</span>
                </button>
            </div>
             <style>{`
                .qr-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
                    gap: 20px;
                    padding: 10px;
                }
                .qr-card {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid #4b5563;
                    background-color: #374151;
                    padding: 15px;
                    border-radius: 8px;
                    text-align: center;
                    color: #f9fafb;
                }
                .qr-card h3 {
                    font-size: 1rem;
                    font-weight: bold;
                    margin: 0 0 8px 0;
                    word-break: break-word;
                }
                .qr-card p {
                    font-size: 0.875rem;
                    margin: 0 0 12px 0;
                    color: #d1d5db;
                    word-break: break-word;
                }
                .qr-card .qr-code-wrapper {
                    padding: 5px;
                    background-color: white;
                    display: inline-block;
                    border-radius: 4px;
                    line-height: 0;
                }
            `}</style>
        </Modal>
      )}

      {teacherToDelete && (
        <ConfirmationModal
          title="Hapus Guru"
          message={
            <>
              Apakah Anda yakin ingin menghapus <strong>{teacherToDelete.name}</strong>? 
              Tindakan ini tidak dapat dibatalkan.
            </>
          }
          onConfirm={() => {
            deleteTeacher(teacherToDelete.id);
            setTeacherToDelete(null);
          }}
          onCancel={() => setTeacherToDelete(null)}
          confirmText="Hapus Guru"
        />
      )}
    </div>
  );
};