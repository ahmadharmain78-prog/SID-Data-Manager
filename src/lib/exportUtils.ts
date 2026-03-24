import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType, TextRun } from 'docx';
import { SIDData } from '../types';

export const exportToExcel = (data: SIDData[], fileName: string = 'data_sid.xlsx') => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data SID');
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
  saveAs(blob, fileName);
};

export const exportToWord = async (data: SIDData[], fileName: string = 'data_sid.docx') => {
  const rows = data.map((item) => {
    return new TableRow({
      children: [
        new TableCell({ children: [new Paragraph(item.nik)] }),
        new TableCell({ children: [new Paragraph(item.nama)] }),
        new TableCell({ children: [new Paragraph(item.alamat)] }),
        new TableCell({ children: [new Paragraph(item.pekerjaan)] }),
      ],
    });
  });

  const table = new Table({
    width: {
      size: 100,
      type: WidthType.PERCENTAGE,
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'NIK', bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Nama', bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Alamat', bold: true })] })] }),
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Pekerjaan', bold: true })] })] }),
        ],
      }),
      ...rows,
    ],
  });

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [new TextRun({ text: 'Data SID (Sistem Informasi Desa)', bold: true, size: 32 })],
            spacing: { after: 400 },
          }),
          table,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, fileName);
};
