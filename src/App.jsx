import React, { useState } from 'react';
import { Button } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import HeaderTable from './components/HeaderTable';
import ReportInfo from './components/ReportInfo';
import IntroText from './components/IntroText';
import ReportSections from './components/ReportSections';
import SignatureSection from './components/SignatureSection';
import PreviewExport from './components/PreviewExport';

function App() {
  const [reportData, setReportData] = useState({
    headerTable: { rows: 2, cols: 2, cells: [] },
    reportInfo: { title: '', fields: [] },
    introText: '',
    sections: [],
    signature: { subtitle: '', image: null }
  });

  const updateReportData = (section, data) => {
    setReportData(prev => ({
      ...prev,
      [section]: data
    }));
  };

  const handleAutoComplete = () => {
    // Datos de ejemplo para autocompletar
    const autoCompleteData = {
      headerTable: {
        rows: 2,
        cols: 2,
        cells: [
          [
            { content: 'EMPRESA DE SEGURIDAD INDUSTRIAL S.A.', type: 'text', rowspan: 1, colspan: 1 },
            { content: 'INFORME TÉCNICO', type: 'text', rowspan: 1, colspan: 1 }
          ],
          [
            { content: 'Departamento de Seguridad', type: 'text', rowspan: 1, colspan: 1 },
            { content: 'Fecha: ' + new Date().toLocaleDateString('es-ES'), type: 'text', rowspan: 1, colspan: 1 }
          ]
        ]
      },
      reportInfo: {
        title: 'INFORME DE SEGURIDAD INDUSTRIAL',
        fields: [
          { title: 'Responsable del Informe', text: 'Ing. Carlos Mendoza' },
          { title: 'Área Evaluada', text: 'Planta de Producción - Línea A' },
          { title: 'Fecha de Inspección', text: new Date().toLocaleDateString('es-ES') }
        ]
      },
      introText: 'La presente evaluación de seguridad industrial se llevó a cabo conforme a las normativas vigentes y los estándares internacionales de seguridad en el trabajo. El objetivo principal es identificar riesgos potenciales y proponer medidas preventivas para garantizar un ambiente laboral seguro y saludable para todos los trabajadores.',
      sections: [
        {
          subtitle: '1. EVALUACIÓN DE RIESGOS IDENTIFICADOS',
          text: 'Durante la inspección se identificaron varios puntos críticos que requieren atención inmediata. Se observó que los equipos de protección personal se encuentran en buen estado y son utilizados correctamente por el personal. Las señalizaciones de seguridad están correctamente instaladas y son visibles en todas las áreas de trabajo.',
          images: [],
          layout: 'text-only'
        },
        {
          subtitle: '2. CONDICIONES DE INFRAESTRUCTURA',
          text: 'Las condiciones de iluminación y ventilación en el área de trabajo son adecuadas y cumplen con los requisitos mínimos establecidos por la normativa. Se verificó que los sistemas de emergencia funcionan correctamente y están debidamente señalizados.',
          images: [],
          layout: 'text-only'
        },
        {
          subtitle: '3. RECOMENDACIONES Y MEDIDAS CORRECTIVAS',
          text: 'Se recomienda implementar medidas adicionales de seguridad en las áreas de mayor riesgo identificadas durante la evaluación. Es necesario realizar capacitaciones periódicas al personal sobre el uso correcto de los equipos de protección y los procedimientos de emergencia.',
          images: [],
          layout: 'text-only'
        }
      ],
      signature: {
        subtitle: 'Atentamente',
        image: null
      }
    };

    setReportData(autoCompleteData);
  };

  const handleClearAll = () => {
    if (window.confirm('¿Estás seguro de que quieres limpiar todos los datos del informe?')) {
      setReportData({
        headerTable: { rows: 2, cols: 2, cells: [] },
        reportInfo: { title: '', fields: [] },
        introText: '',
        sections: [],
        signature: { subtitle: '', image: null }
      });
    }
  };

  return (
    <div className="app-container">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <header className="text-center py-4 mb-4">
              <h1 className="display-4 text-primary fw-bold">
                <i className="bi bi-shield-check me-3"></i>
                Seguridad Industrial
              </h1>
              <p className="lead text-muted">Generador de Informes Profesionales</p>
            </header>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-8">
            <div className="report-builder">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="mb-0 text-primary">
                  <i className="bi bi-gear me-2"></i>
                  Constructor de Informes
                </h4>
                <div className="d-flex gap-2">
                  <Button
                    variant="outline-primary"
                    onClick={handleAutoComplete}
                    className="btn-custom"
                  >
                    <i className="bi bi-magic me-2"></i>
                    Autocompletar
                  </Button>
                  <Button
                    variant="outline-danger"
                    onClick={handleClearAll}
                    className="btn-custom"
                  >
                    <i className="bi bi-trash me-2"></i>
                    Limpiar Todo
                  </Button>
                </div>
              </div>

              <HeaderTable 
                data={reportData.headerTable}
                onUpdate={(data) => updateReportData('headerTable', data)}
              />
              
              <ReportInfo 
                data={reportData.reportInfo}
                onUpdate={(data) => updateReportData('reportInfo', data)}
              />
              
              <IntroText 
                data={reportData.introText}
                onUpdate={(data) => updateReportData('introText', data)}
              />
              
              <ReportSections 
                data={reportData.sections}
                onUpdate={(data) => updateReportData('sections', data)}
              />
              
              <SignatureSection 
                data={reportData.signature}
                onUpdate={(data) => updateReportData('signature', data)}
              />
            </div>
          </div>
          
          <div className="col-lg-4">
            <PreviewExport reportData={reportData} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;