import React, { useState, useRef } from 'react';
import { Button, Form, Card, Row, Col, Alert } from 'react-bootstrap';

const IntroText = ({ data, onUpdate }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingText, setRecordingText] = useState('');
  const [showVoiceAlert, setShowVoiceAlert] = useState(false);
  const textareaRef = useRef(null);

  const handleVoiceToText = () => {
    // Simulación de funcionalidad de voz a texto
    setIsRecording(true);
    setShowVoiceAlert(true);
    
    // Simular proceso de grabación
    setTimeout(() => {
      const sampleTexts = [
        "Este informe presenta los resultados de la inspección de seguridad industrial realizada en las instalaciones de la empresa, con el objetivo de identificar y evaluar los riesgos potenciales en el área de trabajo.",
        "La presente evaluación de seguridad industrial se llevó a cabo conforme a las normativas vigentes y los estándares internacionales de seguridad en el trabajo.",
        "Mediante este documento se reportan las condiciones de seguridad observadas durante la inspección realizada el día de la fecha, incluyendo recomendaciones para la mejora continua.",
        "El presente informe de seguridad industrial tiene como finalidad documentar las condiciones actuales de las instalaciones y proponer medidas preventivas para garantizar un ambiente de trabajo seguro."
      ];
      
      const randomText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
      setRecordingText(randomText);
      setIsRecording(false);
      
      // Mostrar alerta de éxito
      setTimeout(() => {
        setShowVoiceAlert(false);
      }, 3000);
    }, 2000);
  };

  const handleApplyVoiceText = () => {
    if (recordingText.trim()) {
      const newText = data ? data + '\n\n' + recordingText : recordingText;
      onUpdate(newText);
      setRecordingText('');
    }
  };

  const handleClearText = () => {
    onUpdate('');
  };

  const handleFormatText = (format) => {
    const textarea = textareaRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = data.substring(start, end);
      
      let formattedText = '';
      switch (format) {
        case 'bold':
          formattedText = `**${selectedText}**`;
          break;
        case 'italic':
          formattedText = `*${selectedText}*`;
          break;
        case 'underline':
          formattedText = `<u>${selectedText}</u>`;
          break;
        default:
          return;
      }
      
      const newText = data.substring(0, start) + formattedText + data.substring(end);
      onUpdate(newText);
    }
  };

  const wordCount = data ? data.split(/\s+/).filter(word => word.length > 0).length : 0;
  const charCount = data ? data.length : 0;

  return (
    <div className="section-card">
      <h3 className="section-title">
        <i className="bi bi-chat-text"></i>
        Texto Introductorio
      </h3>

      <Row>
        <Col lg={8}>
          <Card>
            <Card.Header className="bg-info text-white">
              <h5 className="mb-0">
                <i className="bi bi-pencil-square me-2"></i>
                Editor de Texto
              </h5>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Texto introductorio del informe:</Form.Label>
                <Form.Control
                  ref={textareaRef}
                  as="textarea"
                  rows={8}
                  value={data || ''}
                  onChange={(e) => onUpdate(e.target.value)}
                  placeholder="Escribe aquí el texto introductorio de tu informe de seguridad industrial..."
                  className="form-control-custom"
                  style={{ resize: 'vertical' }}
                />
              </Form.Group>

              <div className="d-flex flex-wrap gap-2 mb-3">
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={() => handleFormatText('bold')}
                  className="btn-custom"
                  disabled={!data || data.length === 0}
                >
                  <i className="bi bi-type-bold"></i>
                </Button>
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={() => handleFormatText('italic')}
                  className="btn-custom"
                  disabled={!data || data.length === 0}
                >
                  <i className="bi bi-type-italic"></i>
                </Button>
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={() => handleFormatText('underline')}
                  className="btn-custom"
                  disabled={!data || data.length === 0}
                >
                  <i className="bi bi-type-underline"></i>
                </Button>
                <div className="vr"></div>
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={handleClearText}
                  className="btn-custom"
                  disabled={!data || data.length === 0}
                >
                  <i className="bi bi-trash me-1"></i>
                  Limpiar
                </Button>
              </div>

              <div className="text-muted small">
                <i className="bi bi-info-circle me-1"></i>
                Palabras: {wordCount} | Caracteres: {charCount}
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card>
            <Card.Header className="bg-warning text-dark">
              <h5 className="mb-0">
                <i className="bi bi-mic me-2"></i>
                Voz a Texto
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="text-center mb-3">
                <Button
                  variant={isRecording ? "danger" : "warning"}
                  onClick={handleVoiceToText}
                  disabled={isRecording}
                  className={`voice-button ${isRecording ? 'pulse' : ''}`}
                  style={{ 
                    width: '80px', 
                    height: '80px',
                    borderRadius: '50%',
                    fontSize: '1.5rem'
                  }}
                >
                  <i className={`bi ${isRecording ? 'bi-stop-circle' : 'bi-mic'}`}></i>
                </Button>
                <p className="mt-2 mb-0">
                  {isRecording ? 'Grabando...' : 'Haz clic para grabar'}
                </p>
              </div>

              {recordingText && (
                <div className="mb-3">
                  <Form.Label className="small">Texto grabado:</Form.Label>
                  <div 
                    className="border rounded p-2 bg-light"
                    style={{ 
                      minHeight: '100px', 
                      maxHeight: '150px', 
                      overflowY: 'auto',
                      fontSize: '0.9rem'
                    }}
                  >
                    {recordingText}
                  </div>
                  <div className="d-flex gap-2 mt-2">
                    <Button
                      variant="success"
                      size="sm"
                      onClick={handleApplyVoiceText}
                      className="btn-custom btn-success-custom"
                    >
                      <i className="bi bi-check me-1"></i>
                      Aplicar
                    </Button>
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={() => setRecordingText('')}
                      className="btn-custom"
                    >
                      <i className="bi bi-x me-1"></i>
                      Descartar
                    </Button>
                  </div>
                </div>
              )}

              <Alert variant="info" className="small">
                <i className="bi bi-lightbulb me-1"></i>
                <strong>Consejo:</strong> La funcionalidad de voz a texto simula el proceso de grabación. 
                Se generará texto de ejemplo relacionado con informes de seguridad industrial.
              </Alert>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {showVoiceAlert && (
        <Alert 
          variant="success" 
          className="mt-3"
          onClose={() => setShowVoiceAlert(false)}
          dismissible
        >
          <i className="bi bi-check-circle me-2"></i>
          <strong>¡Texto generado exitosamente!</strong> Revisa el texto en el panel de la derecha y aplícalo si es correcto.
        </Alert>
      )}

      <style jsx>{`
        .pulse {
          animation: pulse 1s infinite;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default IntroText;
