/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Table as TableIcon, 
  FileText, 
  Download, 
  Save, 
  X, 
  Printer, 
  Edit2, 
  Eye, 
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Globe,
  RefreshCw,
  AlertCircle,
  Menu,
  Trash
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SIDData, FormField } from './types';
import { exportToExcel, exportToWord } from './lib/exportUtils';

const VILLAGE_SOURCES = [
  { id: 'sukamaju', name: 'Desa Sukamaju (SID)', url: 'https://sukamaju.desa.id' },
  { id: 'mekarsari', name: 'Desa Mekarsari (SID)', url: 'https://mekarsari.desa.id' },
  { id: 'jatiwangi', name: 'Desa Jatiwangi (SID)', url: 'https://jatiwangi.desa.id' },
];

const DEFAULT_FIELDS: FormField[] = [
  { 
    id: 'nik', 
    label: 'NIK', 
    type: 'text', 
    required: true, 
    pattern: '^[0-9]{16}$', 
    errorMessage: 'NIK harus berupa 16 digit angka.',
    maxLength: 16
  },
  { 
    id: 'nama', 
    label: 'Nama Lengkap', 
    type: 'text', 
    required: true,
    minLength: 3,
    errorMessage: 'Nama minimal 3 karakter.'
  },
  { id: 'tempatLahir', label: 'Tempat Lahir', type: 'text' },
  { id: 'tanggalLahir', label: 'Tanggal Lahir', type: 'date', required: true },
  { id: 'jenisKelamin', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'], required: true },
  { id: 'alamat', label: 'Alamat', type: 'text', required: true },
  { id: 'rt', label: 'RT', type: 'text', pattern: '^[0-9]{1,3}$', errorMessage: 'RT harus angka (maks 3 digit).' },
  { id: 'rw', label: 'RW', type: 'text', pattern: '^[0-9]{1,3}$', errorMessage: 'RW harus angka (maks 3 digit).' },
  { id: 'pekerjaan', label: 'Pekerjaan', type: 'text' },
  { id: 'statusPerkawinan', label: 'Status Perkawinan', type: 'select', options: ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'] },
  { id: 'umur', label: 'Umur', type: 'number', required: false },
];

export default function App() {
  const [fields, setFields] = useState<FormField[]>(DEFAULT_FIELDS);
  const [data, setData] = useState<SIDData[]>([]);
  const [view, setView] = useState<'table' | 'form' | 'settings'>('table');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<Partial<SIDData>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newField, setNewField] = useState({ label: '', type: 'text' as const });
  const [selectedSource, setSelectedSource] = useState(VILLAGE_SOURCES[0]);
  const [customSourceUrl, setCustomSourceUrl] = useState('');
  const [isFetching, setIsFetching] = useState(false);

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return undefined;
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    fields.forEach(field => {
      const value = String(formData[field.id as keyof SIDData] || '').trim();
      
      if (field.required && !value) {
        newErrors[field.id] = `${field.label} wajib diisi.`;
      } else if (value) {
        if (field.pattern && !new RegExp(field.pattern).test(value)) {
          newErrors[field.id] = field.errorMessage || 'Format tidak valid.';
        }
        if (field.minLength && value.length < field.minLength) {
          newErrors[field.id] = `Minimal ${field.minLength} karakter.`;
        }
        if (field.maxLength && value.length > field.maxLength) {
          newErrors[field.id] = `Maksimal ${field.maxLength} karakter.`;
        }
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFetchData = async () => {
    const sourceLabel = customSourceUrl || selectedSource.name;
    if (customSourceUrl && !customSourceUrl.startsWith('http')) {
      alert('Silakan masukkan URL yang valid (dimulai dengan http:// atau https://)');
      return;
    }

    setIsFetching(true);
    // Simulate API fetch from SID website
    setTimeout(() => {
      const mockImport: SIDData[] = [
        {
          id: crypto.randomUUID(),
          nik: '3201010101010001',
          nama: 'Asep Sunandar',
          tempatLahir: 'Bandung',
          tanggalLahir: '1985-05-15',
          jenisKelamin: 'Laki-laki',
          alamat: 'Jl. Merdeka No. 10',
          rt: '001',
          rw: '005',
          desa: sourceLabel,
          kecamatan: 'Sukamaju',
          pekerjaan: 'Petani',
          statusPerkawinan: 'Kawin',
          kewarganegaraan: 'WNI',
          umur: calculateAge('1985-05-15')
        },
        {
          id: crypto.randomUUID(),
          nik: '3201010101010002',
          nama: 'Siti Aminah',
          tempatLahir: 'Garut',
          tanggalLahir: '1990-10-20',
          jenisKelamin: 'Perempuan',
          alamat: 'Dusun Caringin',
          rt: '002',
          rw: '005',
          desa: sourceLabel,
          kecamatan: 'Sukamaju',
          pekerjaan: 'Ibu Rumah Tangga',
          statusPerkawinan: 'Kawin',
          kewarganegaraan: 'WNI',
          umur: calculateAge('1990-10-20')
        }
      ];
      setData(prev => [...prev, ...mockImport]);
      setIsFetching(false);
      alert(`Berhasil mengimpor 2 data dari ${sourceLabel}`);
    }, 1500);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingId) {
      setData(prev => prev.map(item => item.id === editingId ? { ...item, ...formData, umur: calculateAge(formData.tanggalLahir || '') } as SIDData : item));
    } else {
      const newData: SIDData = {
        ...formData,
        id: crypto.randomUUID(),
        desa: customSourceUrl || selectedSource.name,
        umur: calculateAge(formData.tanggalLahir || '')
      } as SIDData;
      setData(prev => [...prev, newData]);
    }
    resetForm();
  };

  const resetForm = () => {
    setFormData({});
    setErrors({});
    setEditingId(null);
    setViewingId(null);
    setView('table');
  };

  const handleAddField = () => {
    if (!newField.label) return;
    const id = newField.label.toLowerCase().replace(/\s+/g, '_');
    if (fields.find(f => f.id === id)) {
      alert('Field dengan nama ini sudah ada.');
      return;
    }
    setFields(prev => [...prev, { id, label: newField.label, type: newField.type }]);
    setNewField({ label: '', type: 'text' });
  };

  const handleRemoveField = (id: string) => {
    if (DEFAULT_FIELDS.find(f => f.id === id)) {
      alert('Field bawaan tidak dapat dihapus.');
      return;
    }
    setFields(prev => prev.filter(f => f.id !== id));
  };

  const filteredData = useMemo(() => {
    return data.filter(item => 
      Object.values(item).some(val => 
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [data, searchTerm]);

  const handleEdit = (item: SIDData) => {
    setFormData(item);
    setEditingId(item.id);
    setView('form');
  };

  const handleView = (item: SIDData) => {
    setFormData(item);
    setViewingId(item.id);
    setView('form');
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data ini?')) {
      setData(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleClearAll = () => {
    if (confirm('Apakah Anda yakin ingin mengosongkan SEMUA data? Tindakan ini tidak dapat dibatalkan.')) {
      setData([]);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] font-sans">
      {/* Header */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-10 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <TableIcon className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">SID Data Manager</h1>
        </div>
        
        <div className="flex items-center gap-3 no-print flex-wrap justify-center">
          <div className="flex items-center gap-2 bg-[#F1F5F9] px-3 py-1.5 rounded-xl border border-[#E2E8F0] min-w-[250px]">
            <Globe size={16} className="text-[#64748B]" />
            <div className="flex-1 flex items-center gap-2">
              <select 
                value={customSourceUrl ? 'custom' : selectedSource.id}
                onChange={(e) => {
                  if (e.target.value === 'custom') {
                    setCustomSourceUrl('https://');
                  } else {
                    setCustomSourceUrl('');
                    setSelectedSource(VILLAGE_SOURCES.find(s => s.id === e.target.value)!);
                  }
                }}
                className="bg-transparent text-sm font-medium focus:outline-none border-r border-[#E2E8F0] pr-2"
              >
                {VILLAGE_SOURCES.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
                <option value="custom">URL Kustom...</option>
              </select>
              {customSourceUrl !== '' && (
                <input 
                  type="text"
                  placeholder="Paste link SID desa..."
                  value={customSourceUrl}
                  onChange={(e) => setCustomSourceUrl(e.target.value)}
                  className="bg-transparent text-sm focus:outline-none flex-1"
                />
              )}
            </div>
          </div>

          <button 
            onClick={handleFetchData}
            disabled={isFetching}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition-all disabled:opacity-50"
          >
            <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
            {isFetching ? 'Mengambil...' : 'Ambil Data SID'}
          </button>

          <div className="h-6 w-[1px] bg-[#E2E8F0]" />

          <button 
            onClick={() => setView('settings')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all font-bold text-sm ${view === 'settings' ? 'bg-blue-50 text-blue-600' : 'hover:bg-[#F1F5F9] text-[#64748B]'}`}
          >
            <Menu size={18} />
            Tambah Menu
          </button>

          <button 
            onClick={() => exportToExcel(data)}
            className="p-2 hover:bg-[#F1F5F9] rounded-lg text-[#64748B] transition-colors"
            title="Download Excel"
          >
            <FileSpreadsheet size={20} />
          </button>
          <button 
            onClick={() => exportToWord(data)}
            className="p-2 hover:bg-[#F1F5F9] rounded-lg text-[#64748B] transition-colors"
            title="Download Word"
          >
            <FileText size={20} />
          </button>
          <button 
            onClick={handlePrint}
            className="p-2 hover:bg-[#F1F5F9] rounded-lg text-[#64748B] transition-colors"
            title="Print"
          >
            <Printer size={20} />
          </button>
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {view === 'table' ? (
            <motion.div
              key="table"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Stats & Search */}
              <div className="flex flex-col md:flex-row gap-4 justify-between items-center no-print">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="bg-white p-4 rounded-xl border border-[#E2E8F0] shadow-sm flex flex-col min-w-[120px]">
                    <span className="text-xs text-[#64748B] uppercase font-semibold tracking-wider">Total Data</span>
                    <span className="text-2xl font-bold">{data.length}</span>
                  </div>
                  <button 
                    onClick={() => setView('form')}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl transition-all font-bold shadow-lg shadow-blue-500/20 active:scale-95"
                  >
                    <Plus size={20} />
                    Tambah Data
                  </button>
                  <button 
                    onClick={handleClearAll}
                    disabled={data.length === 0}
                    className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-6 py-3 rounded-xl transition-all font-bold disabled:opacity-50 active:scale-95"
                  >
                    <Trash size={18} />
                    Kosongkan Data
                  </button>
                </div>
                
                <div className="flex items-center gap-2 w-full md:w-auto">
                  <div className="relative flex-1 md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" size={18} />
                    <input 
                      type="text"
                      placeholder="Cari data..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>
                  <button 
                    onClick={() => {}} // Search is automatic, but button provides visual feedback
                    className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl transition-all shadow-md active:scale-95"
                    title="Cari"
                  >
                    <Search size={20} />
                  </button>
                  {searchTerm && (
                    <button 
                      onClick={() => setSearchTerm('')}
                      className="bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] p-2.5 rounded-xl transition-all"
                      title="Bersihkan Pencarian"
                    >
                      <X size={20} />
                    </button>
                  )}
                </div>
              </div>

              {/* Data Table */}
              <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                        {fields.slice(0, 5).map(field => (
                          <th key={field.id} className="px-6 py-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                            {field.label}
                          </th>
                        ))}
                        <th className="px-6 py-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider no-print">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {filteredData.length > 0 ? (
                        filteredData.map((item) => (
                          <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors group">
                            {fields.slice(0, 5).map(field => (
                              <td key={field.id} className={`px-6 py-4 text-sm ${field.id === 'nik' ? 'font-mono' : ''}`}>
                                {item[field.id as keyof SIDData] || '-'}
                              </td>
                            ))}
                            <td className="px-6 py-4 no-print">
                              <div className="flex items-center gap-1">
                                <button 
                                  onClick={() => handleView(item)}
                                  className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                                  title="Lihat Detail"
                                >
                                  <Eye size={16} />
                                </button>
                                <button 
                                  onClick={() => handleEdit(item)}
                                  className="p-2 hover:bg-amber-50 text-amber-600 rounded-lg transition-colors"
                                  title="Edit Data"
                                >
                                  <Edit2 size={16} />
                                </button>
                                <button 
                                  onClick={() => handleDelete(item.id)}
                                  className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                                  title="Hapus Data"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-[#94A3B8]">
                            <div className="flex flex-col items-center gap-2">
                              <TableIcon size={48} className="opacity-20" />
                              <p>Belum ada data yang tersedia.</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          ) : view === 'form' ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-3xl mx-auto"
            >
              <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-lg overflow-hidden">
                <div className="px-8 py-6 border-b border-[#E2E8F0] flex justify-between items-center bg-[#F8FAFC]">
                  <h2 className="text-xl font-bold">
                    {viewingId ? 'Detail Data' : editingId ? 'Edit Data' : 'Input Data Baru'}
                  </h2>
                  <button 
                    onClick={resetForm}
                    className="p-2 hover:bg-[#E2E8F0] rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <form onSubmit={handleSave} className="p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {fields.map((field) => (
                      <div key={field.id} className="space-y-2">
                        <label className="text-sm font-semibold text-[#64748B] uppercase tracking-wider">
                          {field.label} {field.required && <span className="text-red-500">*</span>}
                        </label>
                        
                        {field.type === 'select' ? (
                          <select
                            disabled={!!viewingId}
                            required={field.required}
                            value={formData[field.id as keyof SIDData] || ''}
                            onChange={(e) => {
                              setFormData(prev => ({ ...prev, [field.id]: e.target.value }));
                              if (errors[field.id]) setErrors(prev => {
                                const next = { ...prev };
                                delete next[field.id];
                                return next;
                              });
                            }}
                            className={`w-full px-4 py-2 bg-white border ${errors[field.id] ? 'border-red-500 ring-2 ring-red-500/10' : 'border-[#E2E8F0]'} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-[#F1F5F9] disabled:cursor-not-allowed transition-all`}
                          >
                            <option value="">Pilih {field.label}</option>
                            {field.options?.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type}
                            disabled={!!viewingId || field.id === 'umur'}
                            required={field.required}
                            value={formData[field.id as keyof SIDData] || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              setFormData(prev => {
                                const updated = { ...prev, [field.id]: value };
                                if (field.id === 'tanggalLahir') {
                                  updated.umur = calculateAge(value);
                                }
                                return updated;
                              });
                              if (errors[field.id]) setErrors(prev => {
                                const next = { ...prev };
                                delete next[field.id];
                                return next;
                              });
                            }}
                            className={`w-full px-4 py-2 bg-white border ${errors[field.id] ? 'border-red-500 ring-2 ring-red-500/10' : 'border-[#E2E8F0]'} rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:bg-[#F1F5F9] disabled:cursor-not-allowed transition-all`}
                            placeholder={field.id === 'umur' ? 'Otomatis dihitung' : `Masukkan ${field.label}`}
                          />
                        )}
                        {errors[field.id] && (
                          <motion.p 
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-xs text-red-500 flex items-center gap-1 mt-1 font-medium"
                          >
                            <AlertCircle size={12} />
                            {errors[field.id]}
                          </motion.p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="pt-6 border-t border-[#E2E8F0] flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-6 py-2 border border-[#E2E8F0] hover:bg-[#F1F5F9] rounded-xl font-medium transition-colors"
                    >
                      {viewingId ? 'Tutup' : 'Batal'}
                    </button>
                    {!viewingId && (
                      <button
                        type="submit"
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded-xl font-bold transition-all shadow-md hover:shadow-lg active:scale-95"
                      >
                        <Save size={18} />
                        Simpan Data
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </motion.div>
          ) : view === 'settings' ? (
            <motion.div
              key="settings"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-lg overflow-hidden">
                <div className="px-8 py-6 border-b border-[#E2E8F0] flex justify-between items-center bg-[#F8FAFC]">
                  <h2 className="text-xl font-bold">Pengaturan Field Data</h2>
                  <button onClick={() => setView('table')} className="p-2 hover:bg-[#E2E8F0] rounded-full"><X size={20} /></button>
                </div>
                <div className="p-8 space-y-6">
                  <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 space-y-4">
                    <h3 className="font-bold text-blue-900">Tambah Field Kustom</h3>
                    <div className="flex flex-col md:flex-row gap-3">
                      <input 
                        type="text" 
                        placeholder="Label Field (misal: No. Telepon)"
                        value={newField.label}
                        onChange={(e) => setNewField(prev => ({ ...prev, label: e.target.value }))}
                        className="flex-1 px-4 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                      <select 
                        value={newField.type}
                        onChange={(e) => setNewField(prev => ({ ...prev, type: e.target.value as any }))}
                        className="px-4 py-2 border border-blue-200 rounded-lg"
                      >
                        <option value="text">Teks</option>
                        <option value="number">Angka</option>
                        <option value="date">Tanggal</option>
                      </select>
                      <button 
                        onClick={handleAddField}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition-colors"
                      >
                        Tambah
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-bold text-[#1E293B]">Daftar Field Aktif</h3>
                    <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl">
                      {fields.map((field) => (
                        <div key={field.id} className="px-4 py-3 flex justify-between items-center hover:bg-[#F8FAFC]">
                          <div>
                            <p className="font-medium">{field.label}</p>
                            <p className="text-xs text-[#64748B] uppercase">{field.type}</p>
                          </div>
                          {!DEFAULT_FIELDS.find(f => f.id === field.id) && (
                            <button 
                              onClick={() => handleRemoveField(field.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      {/* Print Styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white; }
          main { padding: 0; }
          .bg-white { border: none !important; box-shadow: none !important; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #E2E8F0; padding: 8px; }
        }
      `}</style>
    </div>
  );
}
