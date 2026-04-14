import * as XLSX from 'xlsx'
import { calcWeightedAverage, calcFinalGrade, applyRounding } from './calculations'

export async function exportToExcel(roomName: string, data: any[]) {
  const worksheetData = data.map((row, index) => ({
    '#': index + 1,
    'Nom Complet': `${row.last_name.toUpperCase()} ${row.first_name}`,
    'Matricule': row.student_id,
    'CC Total /30': applyRounding(row.ccTotal, 'tenth'),
    'TP Total /40': applyRounding(row.tpTotal, 'tenth'),
    'SN /40': row.sn,
    'Note Finale /100': applyRounding(row.finalGrade, 'tenth'),
    'Résultat': row.finalGrade >= 50 ? 'Admis' : 'Ajourné'
  }))

  const worksheet = XLSX.utils.json_to_sheet(worksheetData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Notes')

  XLSX.writeFile(workbook, `${roomName}_Notes.xlsx`)
}

export async function exportToCSV(roomName: string, data: any[]) {
  const worksheetData = data.map((row, index) => ({
    '#': index + 1,
    'Nom Complet': `${row.last_name.toUpperCase()} ${row.first_name}`,
    'Matricule': row.student_id,
    'Note Finale /100': applyRounding(row.finalGrade, 'tenth'),
    'Résultat': row.finalGrade >= 50 ? 'Admis' : 'Ajourné'
  }))

  const worksheet = XLSX.utils.json_to_sheet(worksheetData)
  const csv = XLSX.utils.sheet_to_csv(worksheet)
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.setAttribute('download', `${roomName}_Notes.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
