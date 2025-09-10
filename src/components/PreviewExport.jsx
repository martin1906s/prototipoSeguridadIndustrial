import React, { useState } from 'react';
import { Button, Card, Alert, Spinner } from 'react-bootstrap';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';

const PreviewExport = ({ reportData }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState('');

  const renderHeaderTable = () => {
    if (!reportData.headerTable.cells || reportData.headerTable.cells.length === 0) {
      return null;
    }

    return (
      <div className="preview-section">
        <table className="table table-bordered" style={{ width: '100%', marginBottom: '2rem' }}>
          <tbody>
            {Array.from({ length: reportData.headerTable.rows }, (_, rowIndex) => (
              <tr key={rowIndex}>
                {Array.from({ length: reportData.headerTable.cols }, (_, colIndex) => {
                  const cell = reportData.headerTable.cells[rowIndex]?.[colIndex];
                  if (!cell) return <td key={colIndex}></td>;
                  
                  // Verificar si esta celda está siendo ocupada por una celda combinada
                  let isOccupied = false;
                  for (let r = 0; r < rowIndex; r++) {
                    for (let c = 0; c < reportData.headerTable.cols; c++) {
                      const checkCell = reportData.headerTable.cells[r]?.[c];
                      if (checkCell && 
                          r + checkCell.rowspan > rowIndex && 
                          c + checkCell.colspan > colIndex &&
                          c <= colIndex) {
                        isOccupied = true;
                        break;
                      }
                    }
                    if (isOccupied) break;
                  }

                  if (isOccupied) return null;

                  return (
                    <td
                      key={colIndex}
                      rowSpan={cell.rowspan}
                      colSpan={cell.colspan}
                      style={{ 
                        padding: '10px',
                        border: '1px solid #dee2e6',
                        verticalAlign: 'middle',
                        textAlign: 'center'
                      }}
                    >
                      {cell.type === 'image' && cell.image ? (
                        <img 
                          src={cell.image} 
                          alt="Imagen" 
                          style={{ maxWidth: '100%', maxHeight: '100px', objectFit: 'contain' }}
                        />
                      ) : (
                        <div style={{ minHeight: '20px' }}>
                          {cell.content || ''}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderReportInfo = () => {
    if (!reportData.reportInfo.fields || reportData.reportInfo.fields.length === 0) {
      return null;
    }

    return (
      <div className="preview-section">
        <table className="table table-bordered" style={{ width: '100%', marginBottom: '2rem' }}>
          <tbody>
            <tr>
              <td 
                colSpan="2" 
                style={{ 
                  textAlign: 'center', 
                  fontWeight: 'bold',
                  backgroundColor: '#0d6efd',
                  color: 'white',
                  padding: '15px',
                  fontSize: '1.1rem'
                }}
              >
                {reportData.reportInfo.title || 'Título del Informe'}
              </td>
            </tr>
            {reportData.reportInfo.fields.map((field, index) => (
              <tr key={index}>
                <td style={{ 
                  fontWeight: 'bold', 
                  backgroundColor: '#f8f9fa',
                  width: '30%',
                  padding: '10px'
                }}>
                  {field.title}
                </td>
                <td style={{ padding: '10px' }}>
                  {field.text}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderIntroText = () => {
    if (!reportData.introText) return null;

    return (
      <div className="preview-section">
        <p style={{ textAlign: 'justify', lineHeight: '1.6', marginBottom: '2rem' }}>
          {reportData.introText}
        </p>
      </div>
    );
  };

  const renderSections = () => {
    if (!reportData.sections || reportData.sections.length === 0) return null;

    return (
      <div className="preview-section">
        {reportData.sections.map((section, index) => (
          <div key={index} style={{ marginBottom: '2rem' }}>
            <h3 style={{ 
              color: '#0d6efd', 
              borderBottom: '1px solid #e9ecef',
              paddingBottom: '0.5rem',
              marginBottom: '1rem'
            }}>
              {section.subtitle}
            </h3>
            
            {section.layout === 'text-image' && (
              <div style={{ display: 'flex', gap: '20px', marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ textAlign: 'justify', lineHeight: '1.6' }}>
                    {section.text}
                  </p>
                </div>
                <div style={{ flex: 1 }}>
                  {section.images.map((img, imgIndex) => (
                    <img
                      key={img.id}
                      src={img.src}
                      alt={`Imagen ${imgIndex + 1}`}
                      style={{ 
                        maxWidth: '100%', 
                        height: 'auto',
                        borderRadius: '4px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        marginBottom: '10px'
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
            
            {section.layout === 'image-text' && (
              <div style={{ display: 'flex', gap: '20px', marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                  {section.images.map((img, imgIndex) => (
                    <img
                      key={img.id}
                      src={img.src}
                      alt={`Imagen ${imgIndex + 1}`}
                      style={{ 
                        maxWidth: '100%', 
                        height: 'auto',
                        borderRadius: '4px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        marginBottom: '10px'
                      }}
                    />
                  ))}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ textAlign: 'justify', lineHeight: '1.6' }}>
                    {section.text}
                  </p>
                </div>
              </div>
            )}
            
            {section.layout === 'text-only' && (
              <p style={{ textAlign: 'justify', lineHeight: '1.6', marginBottom: '1rem' }}>
                {section.text}
              </p>
            )}
            
            {section.layout === 'image-only' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', marginBottom: '1rem' }}>
                {section.images.map((img, imgIndex) => (
                  <img
                    key={img.id}
                    src={img.src}
                    alt={`Imagen ${imgIndex + 1}`}
                    style={{ 
                      maxWidth: '100%', 
                      height: '200px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderSignature = () => {
    if (!reportData.signature.subtitle && !reportData.signature.image) return null;

    return (
      <div className="preview-section" style={{ marginTop: '3rem' }}>
        <div style={{ textAlign: 'right' }}>
          <p style={{ marginBottom: '2rem' }}>
            <strong>{reportData.signature.subtitle || 'Atentamente'}</strong>
          </p>
          
          {reportData.signature.image && (
            <div style={{ marginBottom: '1rem' }}>
              <img
                src={reportData.signature.image.src}
                alt="Firma"
                style={{ 
                  maxWidth: '200px', 
                  maxHeight: '100px',
                  objectFit: 'contain'
                }}
              />
            </div>
          )}
          
          <div style={{ borderTop: '1px solid #000', width: '200px', marginLeft: 'auto', marginTop: '2rem' }}>
            <p style={{ marginTop: '0.5rem', marginBottom: '0' }}>
              Fecha: _______________
            </p>
          </div>
        </div>
      </div>
    );
  };

  const generatePDF = async () => {
    setIsExporting(true);
    setExportType('PDF');
    
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      let yPosition = 20;
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);
      const maxY = pageHeight - margin;
      
      // Función para verificar si hay espacio y agregar nueva página si es necesario
      const checkPageBreak = (requiredHeight) => {
        if (yPosition + requiredHeight > maxY) {
          pdf.addPage();
          yPosition = 20;
          return true;
        }
        return false;
      };
      
      // Función para agregar texto con mejor control de salto de página
      const addText = (text, fontSize = 11, isBold = false, alignment = 'left', spacing = 6) => {
        if (!text || text.trim() === '') return;
        
        pdf.setFontSize(fontSize);
        pdf.setFont('helvetica', isBold ? 'bold' : 'normal');
        
        const lines = pdf.splitTextToSize(text, contentWidth);
        const lineHeight = fontSize * 0.5;
        const totalHeight = (lines.length * lineHeight) + spacing;
        
        checkPageBreak(totalHeight);
        
        lines.forEach(line => {
          if (yPosition > maxY - lineHeight) {
            pdf.addPage();
            yPosition = 20;
          }
          
          let xPosition = margin;
          if (alignment === 'center') {
            xPosition = pageWidth / 2;
          } else if (alignment === 'right') {
            xPosition = pageWidth - margin;
          }
          
          pdf.text(line, xPosition, yPosition);
          yPosition += lineHeight;
        });
        
        yPosition += spacing;
      };
      
      // Función para agregar imagen
      const addImage = async (imageSrc, maxWidth = 80, maxHeight = 60) => {
        try {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          
          return new Promise((resolve) => {
            img.onload = () => {
              const aspectRatio = img.width / img.height;
              let imgWidth = maxWidth;
              let imgHeight = maxWidth / aspectRatio;
              
              if (imgHeight > maxHeight) {
                imgHeight = maxHeight;
                imgWidth = maxHeight * aspectRatio;
              }
              
              if (yPosition + imgHeight > maxY) {
                pdf.addPage();
                yPosition = 20;
              }
              
              const x = margin + (contentWidth - imgWidth) / 2;
              pdf.addImage(img, 'JPEG', x, yPosition - imgHeight, imgWidth, imgHeight);
              yPosition += imgHeight + 10;
              resolve();
            };
            img.onerror = () => {
              addText('[Imagen no disponible]', 10, false, 'center');
              resolve();
            };
            img.src = imageSrc;
          });
        } catch (error) {
          addText('[Error al cargar imagen]', 10, false, 'center');
        }
      };
      
      // Función para agregar tabla mejorada
      const addTable = (data, title = null) => {
        if (!data || data.length === 0) return;
        
        const cellHeight = 8;
        const cellPadding = 4;
        const tableWidth = contentWidth;
        const numCols = data[0] ? data[0].length : 1;
        const colWidth = tableWidth / numCols;
        const tableHeight = data.length * cellHeight;
        
        checkPageBreak(tableHeight + 15);
        
        // Dibujar título si existe
        if (title) {
          addText(title, 12, true, 'center', 8);
        }
        
        // Dibujar tabla
        data.forEach((row, rowIndex) => {
          if (yPosition > maxY - cellHeight) {
            pdf.addPage();
            yPosition = 20;
          }
          
          row.forEach((cell, colIndex) => {
            const x = margin + (colIndex * colWidth);
            const cellText = cell ? cell.toString() : '';
            
            // Dibujar borde de celda
            pdf.rect(x, yPosition - cellHeight, colWidth, cellHeight);
            
            // Configurar texto
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            
            // Truncar texto si es muy largo
            const maxChars = Math.floor(colWidth / 2.5);
            const displayText = cellText.length > maxChars ? 
              cellText.substring(0, maxChars - 3) + '...' : cellText;
            
            // Centrar texto en la celda
            const textX = x + cellPadding;
            const textY = yPosition - cellPadding;
            
            pdf.text(displayText, textX, textY);
          });
          yPosition += cellHeight;
        });
        
        yPosition += 12;
      };
      
      // Header Table
      if (reportData.headerTable.cells && reportData.headerTable.cells.length > 0) {
        const tableData = [];
        for (let row = 0; row < reportData.headerTable.rows; row++) {
          const rowData = [];
          for (let col = 0; col < reportData.headerTable.cols; col++) {
            const cell = reportData.headerTable.cells[row]?.[col];
            if (cell) {
              if (cell.type === 'image' && cell.image) {
                rowData.push('[Imagen]');
              } else {
                rowData.push(cell.content || '');
              }
            } else {
              rowData.push('');
            }
          }
          tableData.push(rowData);
        }
        addTable(tableData, 'Encabezado del Informe');
      }
      
      // Report Info Table
      if (reportData.reportInfo.fields && reportData.reportInfo.fields.length > 0) {
        const tableData = [
          [reportData.reportInfo.title || 'Título del Informe', '']
        ];
        reportData.reportInfo.fields.forEach(field => {
          tableData.push([field.title, field.text]);
        });
        addTable(tableData, 'Información del Informe');
      }
      
      // Intro Text
      if (reportData.introText) {
        addText(reportData.introText, 11, false, 'justify', 8);
      }
      
      // Sections
      if (reportData.sections && reportData.sections.length > 0) {
        for (let i = 0; i < reportData.sections.length; i++) {
          const section = reportData.sections[i];
          
          // Título de la sección
          addText(section.subtitle, 12, true, 'left', 6);
          
          // Texto de la sección
          if (section.text) {
            addText(section.text, 11, false, 'justify', 8);
          }
          
          // Imágenes de la sección
          if (section.images && section.images.length > 0) {
            for (const image of section.images) {
              await addImage(image.src, 100, 80);
            }
          }
          
          // Espacio entre secciones
          if (i < reportData.sections.length - 1) {
            yPosition += 8;
          }
        }
      }
      
      // Signature
      if (reportData.signature.subtitle || reportData.signature.image) {
        yPosition += 20;
        addText(reportData.signature.subtitle || 'Atentamente', 11, true, 'right', 8);
        
        // Imagen de firma si existe
        if (reportData.signature.image) {
          await addImage(reportData.signature.image.src, 60, 40);
        }
        
        addText('_________________________', 11, false, 'right', 5);
        addText('Fecha: _______________', 11, false, 'right', 5);
      }
      
      pdf.save('informe-seguridad-industrial.pdf');
    } catch (error) {
      console.error('Error generando PDF:', error);
      alert('Error al generar el PDF. Inténtalo de nuevo.');
    } finally {
      setIsExporting(false);
      setExportType('');
    }
  };

  const generateWord = async () => {
    setIsExporting(true);
    setExportType('Word');
    
    try {
      // Crear un documento HTML mejorado que se pueda convertir a Word
      let htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Informe de Seguridad Industrial</title>
          <style>
            body { 
              font-family: 'Times New Roman', serif; 
              margin: 2cm; 
              line-height: 1.6;
              font-size: 12pt;
            }
            table { 
              border-collapse: collapse; 
              width: 100%; 
              margin-bottom: 20px; 
              font-size: 11pt;
            }
            th, td { 
              border: 1px solid #000; 
              padding: 8px; 
              text-align: left; 
              vertical-align: top;
            }
            th { 
              background-color: #f5f5f5; 
              font-weight: bold; 
            }
            .title { 
              font-size: 14pt; 
              font-weight: bold; 
              text-align: center; 
              margin-bottom: 15px; 
            }
            .section-title { 
              font-size: 13pt; 
              font-weight: bold; 
              margin-top: 20px; 
              margin-bottom: 10px; 
              color: #2c3e50;
            }
            .signature { 
              text-align: right; 
              margin-top: 40px; 
            }
            .text-justify { 
              text-align: justify; 
              margin-bottom: 15px;
            }
            .image-container {
              text-align: center;
              margin: 15px 0;
            }
            .image-container img {
              max-width: 300px;
              max-height: 200px;
              border: 1px solid #ddd;
              padding: 5px;
            }
            .signature-line {
              border-bottom: 1px solid #000;
              width: 200px;
              display: inline-block;
              margin-left: 10px;
            }
          </style>
        </head>
        <body>
      `;

      // Header Table
      if (reportData.headerTable.cells && reportData.headerTable.cells.length > 0) {
        htmlContent += '<h3 class="section-title">Encabezado del Informe</h3>';
        htmlContent += '<table>';
        for (let row = 0; row < reportData.headerTable.rows; row++) {
          htmlContent += '<tr>';
          for (let col = 0; col < reportData.headerTable.cols; col++) {
            const cell = reportData.headerTable.cells[row]?.[col];
            if (cell) {
              if (cell.type === 'image' && cell.image) {
                htmlContent += `<td><div class="image-container"><img src="${cell.image}" alt="Imagen" /></div></td>`;
              } else {
                htmlContent += `<td>${cell.content || ''}</td>`;
              }
            } else {
              htmlContent += '<td></td>';
            }
          }
          htmlContent += '</tr>';
        }
        htmlContent += '</table>';
      }

      // Report Info Table
      if (reportData.reportInfo.fields && reportData.reportInfo.fields.length > 0) {
        htmlContent += '<h3 class="section-title">Información del Informe</h3>';
        htmlContent += '<table>';
        htmlContent += `<tr><th colspan="2" class="title">${reportData.reportInfo.title || 'Título del Informe'}</th></tr>`;
        reportData.reportInfo.fields.forEach(field => {
          htmlContent += `<tr><td><strong>${field.title}</strong></td><td>${field.text}</td></tr>`;
        });
        htmlContent += '</table>';
      }

      // Intro Text
      if (reportData.introText) {
        htmlContent += `<p class="text-justify">${reportData.introText}</p>`;
      }

      // Sections
      if (reportData.sections && reportData.sections.length > 0) {
        reportData.sections.forEach((section, index) => {
          htmlContent += `<h3 class="section-title">${section.subtitle}</h3>`;
          
          if (section.text) {
            htmlContent += `<p class="text-justify">${section.text}</p>`;
          }
          
          // Imágenes de la sección
          if (section.images && section.images.length > 0) {
            section.images.forEach(image => {
              htmlContent += `<div class="image-container"><img src="${image.src}" alt="${image.name || 'Imagen'}" /></div>`;
            });
          }
          
          // Espacio entre secciones
          if (index < reportData.sections.length - 1) {
            htmlContent += '<br/>';
          }
        });
      }

      // Signature
      if (reportData.signature.subtitle || reportData.signature.image) {
        htmlContent += '<div class="signature">';
        htmlContent += `<p><strong>${reportData.signature.subtitle || 'Atentamente'}</strong></p>`;
        
        // Imagen de firma si existe
        if (reportData.signature.image) {
          htmlContent += `<div class="image-container"><img src="${reportData.signature.image.src}" alt="Firma" style="max-width: 150px; max-height: 80px;" /></div>`;
        }
        
        htmlContent += '<p>_________________________</p>';
        htmlContent += '<p>Fecha: _______________</p>';
        htmlContent += '</div>';
      }

      htmlContent += '</body></html>';

      // Crear blob con el contenido HTML
      const blob = new Blob([htmlContent], { type: 'application/msword' });
      
      // Crear enlace de descarga
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'informe-seguridad-industrial.doc';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Error generando Word:', error);
      alert('Error al generar el documento Word. Inténtalo de nuevo.');
    } finally {
      setIsExporting(false);
      setExportType('');
    }
  };

  const hasContent = () => {
    return (
      (reportData.headerTable.cells && reportData.headerTable.cells.length > 0) ||
      (reportData.reportInfo.fields && reportData.reportInfo.fields.length > 0) ||
      reportData.introText ||
      (reportData.sections && reportData.sections.length > 0) ||
      reportData.signature.subtitle ||
      reportData.signature.image
    );
  };

  return (
    <div className="preview-container">
      <h4 className="preview-title">
        <i className="bi bi-eye me-2"></i>
        Vista Previa
      </h4>

      <div className="mb-3">
        <Button
          variant="danger"
          onClick={generatePDF}
          disabled={!hasContent() || isExporting}
          className="btn-custom btn-danger-custom w-100 mb-2"
        >
          {isExporting && exportType === 'PDF' ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Generando PDF...
            </>
          ) : (
            <>
              <i className="bi bi-file-pdf me-2"></i>
              Exportar a PDF
            </>
          )}
        </Button>

        <Button
          variant="primary"
          onClick={generateWord}
          disabled={!hasContent() || isExporting}
          className="btn-custom btn-primary-custom w-100"
        >
          {isExporting && exportType === 'Word' ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Generando Word...
            </>
          ) : (
            <>
              <i className="bi bi-file-word me-2"></i>
              Exportar a Word
            </>
          )}
        </Button>
      </div>

      {!hasContent() ? (
        <Alert variant="info" className="text-center">
          <i className="bi bi-info-circle me-2"></i>
          Agrega contenido al informe para ver la vista previa
        </Alert>
      ) : (
        <div 
          id="report-preview" 
          className="preview-content"
          style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            maxHeight: '600px',
            overflowY: 'auto'
          }}
        >
          {renderHeaderTable()}
          {renderReportInfo()}
          {renderIntroText()}
          {renderSections()}
          {renderSignature()}
        </div>
      )}

      <Alert variant="success" className="mt-3 small">
        <i className="bi bi-check-circle me-2"></i>
        <strong>Listo para exportar:</strong> Tu informe se generará con toda la estructura y contenido que has creado.
      </Alert>
    </div>
  );
};

export default PreviewExport;
