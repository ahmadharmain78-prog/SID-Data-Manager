/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SIDData {
  id: string;
  nik: string;
  nama: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  alamat: string;
  rt: string;
  rw: string;
  desa: string;
  kecamatan: string;
  pekerjaan: string;
  statusPerkawinan: string;
  kewarganegaraan: string;
  umur?: number;
  [key: string]: any; // Allow for dynamic fields
}

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select';
  options?: string[];
  required?: boolean;
  pattern?: string;
  errorMessage?: string;
  minLength?: number;
  maxLength?: number;
}
