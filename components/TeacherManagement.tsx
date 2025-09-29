import React, { useState } from 'react';
import * as QRCodeReact from 'qrcode.react';
import type { Teacher } from '../types';
import { Modal } from './Modal';
import { ConfirmationModal } from './ConfirmationModal';
import { UserPlusIcon, QrCodeIcon, TrashIcon, PrinterIcon } from './icons';

// Handle potential module format discrepancies from the CDN.
const QRCode = (QRCodeReact as any).QRCode || QRCodeReact.default;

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

  const handlePrint = () => {
    const printContent = document.getElementById('printable-qr');
    if (printContent) {
      const windowUrl = 'about:blank';
      const uniqueName = new Date().getTime();
      const windowName = `Print_${uniqueName}`;
      const printWindow = window.open(windowUrl, windowName, 'left=50,top=50,width=800,height=600');
      
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Cetak Kode QR</title>
              <style>
                body { font-family: sans-serif; text-align: center; margin-top: 50px; }
                h1 { font-size: 24px; }
                p { font-size: 18px; }
              </style>
            </head>
            <body>${printContent.innerHTML}</body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
      }
    }
  };

  const handlePrintAll = () => {
    const printContent = document.getElementById('printable-all-qrs');
    if (printContent) {
        const printWindow = window.open('', '_blank', 'height=600,width=800');
        if (printWindow) {
            printWindow.document.write('<html><head><title>Semua Kode QR Guru</title>');
            printWindow.document.write(`
                <style>
                    body { 
                        font-family: sans-serif; 
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    @page { 
                        size: auto; 
                        margin: 15mm; 
                    }
                    .qr-grid { 
                        display: grid; 
                        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
                        gap: 15mm 10mm;
                        width: 100%;
                    }
                    .qr-card { 
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center; /* Ensures vertical centering */
                        border: 1px solid #000; /* Black border for high contrast */
                        padding: 10px; 
                        border-radius: 8px;
                        page-break-inside: avoid;
                        text-align: center;
                        box-sizing: border-box;
                        overflow: hidden;
                    }
                    .qr-card h3 { 
                        font-size: 14px; 
                        font-weight: bold; 
                        margin: 0 0 5px 0; 
                        word-break: break-word;
                        color: #000; /* Black text for high contrast */
                    }
                    .qr-card p { 
                        font-size: 12px; 
                        margin: 0 0 10px 0; 
                        color: #000; /* Black text for high contrast */
                        word-break: break-word;
                    }
                    .qr-card .qr-code-wrapper { 
                        padding: 5px; 
                        background-color: white !important;
                        display: inline-block; 
                        border-radius: 4px;
                        line-height: 0;
                    }
                    @media print {
                        button { display: none !important; }
                    }
                </style>
            `);
            printWindow.document.write('</head><body>');
            printWindow.document.write(printContent.innerHTML);
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.focus();
            printWindow.print();
            printWindow.close();
        }
    }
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
            <div id="printable-qr" className="flex flex-col items-center justify-center text-center p-4">
                <h1 className="text-2xl font-bold mb-2 text-gray-100">{selectedTeacher.name}</h1>
                <p className="text-lg mb-4 text-gray-300">{selectedTeacher.subject}</p>
                <div className="p-4 bg-white rounded-lg inline-block">
                    <QRCode value={selectedTeacher.id} size={256} level="H" />
                </div>
            </div>
            <div className="mt-6 flex justify-center">
                <button onClick={handlePrint} className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition duration-300">
                    <PrinterIcon />
                    <span>Cetak Kode QR</span>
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
                <button onClick={handlePrintAll} className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition duration-300">
                    <PrinterIcon />
                    <span>Cetak Semua</span>
                </button>
            </div>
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