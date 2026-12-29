import { jsPDF } from 'jspdf';
import { AVISO, type Cotizacion } from './cotizador';

interface Foto { datos: string; proporcion: number }

export function crearPdf(titulo: string, c: Cotizacion, foto?: Foto) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = 20;
  pdf.setFont('helvetica', 'bold').setFontSize(18).text(titulo, 15, y);
  pdf.setFont('helvetica', 'normal').setFontSize(10).setTextColor(100);
  pdf.text(new Date().toLocaleDateString('es-CL'), 195, y, { align: 'right' });
  pdf.text(c.modelo, 15, (y += 7));
  for (const dato of c.cliente ?? [])
    for (const renglon of pdf.splitTextToSize(dato, 180)) pdf.text(renglon, 15, (y += 5));
  // Un espacio para separar los datos de las piezas.
  y += c.cliente?.length ? 10 : 6;
  if (foto) {
    // Cabe en 180 x 100 mm sin deformarse.
    const ancho = Math.min(180, 100 * foto.proporcion);
    pdf.addImage(foto.datos, 'JPEG', 15 + (180 - ancho) / 2, y, ancho, ancho / foto.proporcion);
    y += ancho / foto.proporcion + 10;
  }
  pdf.setFontSize(11).setTextColor(30);
  for (const l of c.lineas) {
    if (y > 270) {
      pdf.addPage();
      y = 20;
    }
    pdf.text(l.nombre, 15, y);
    pdf.text(l.detalle, 130, y);
    pdf.text(l.valor, 195, y, { align: 'right' });
    pdf.setDrawColor(220).line(15, y + 2.5, 195, y + 2.5);
    y += 8;
  }
  if (y > 235) {
    pdf.addPage();
    y = 20;
  }
  pdf.setFont('helvetica', 'bold').setFontSize(14).text('Total referencial', 15, (y += 4));
  pdf.text(c.total, 195, y, { align: 'right' });
  pdf.setFont('helvetica', 'normal').setFontSize(9).setTextColor(100).text([...(c.condiciones ?? []), '', AVISO], 15, y + 10);
  return pdf;
}
