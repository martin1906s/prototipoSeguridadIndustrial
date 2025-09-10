import React, { useState, useRef } from 'react';
import { Button, Form, Card, Row, Col, Alert } from 'react-bootstrap';

const SignatureSection = ({ data, onUpdate }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        onUpdate({
          ...data,
          image: {
            src: e.target.result,
            name: file.name,
            size: file.size
          }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onUpdate({
          ...data,
          image: {
            src: event.target.result,
            name: imageFile.name,
            size: imageFile.size
          }
        });
      };
      reader.readAsDataURL(imageFile);
    }
  };

  const handleRemoveImage = () => {
    onUpdate({
      ...data,
      image: null
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderSignaturePreview = () => {
    return (
      <div className="signature-preview">
        {data.image ? (
          <div className="text-center">
            <img
              src={data.image.src}
              alt="Firma"
              className="signature-image"
              style={{ maxWidth: '100%', maxHeight: '120px', objectFit: 'contain' }}
            />
            <div className="mt-2">
              <small className="text-muted">
                {data.image.name} ({formatFileSize(data.image.size)})
              </small>
            </div>
          </div>
        ) : (
          <div className="text-center text-muted">
            <i className="bi bi-pen fs-1"></i>
            <p className="mt-2 mb-0">No hay firma cargada</p>
            <small>Sube una imagen de tu firma o sello</small>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="section-card">
      <h3 className="section-title">
        <i className="bi bi-pen"></i>
        Sección de Firma
      </h3>

      <Row>
        <Col lg={6}>
          <Card>
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-gear me-2"></i>
                Configuración
              </h5>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Subtítulo de la firma:</Form.Label>
                <Form.Control
                  type="text"
                  value={data.subtitle || ''}
                  onChange={(e) => onUpdate({ ...data, subtitle: e.target.value })}
                  placeholder="Ej: Atentamente, Firmado por, Responsable del informe..."
                  className="form-control-custom"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Subir firma o sello:</Form.Label>
                <div
                  className={`image-upload-area ${isDragging ? 'dragover' : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <i className="bi bi-cloud-upload fs-1 text-primary"></i>
                  <p className="mb-1">Haz clic para subir imagen</p>
                  <small className="text-muted">o arrastra y suelta aquí</small>
                  <br />
                  <small className="text-muted">Formatos: JPG, PNG, GIF (máx. 5MB)</small>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
              </Form.Group>

              {data.image && (
                <div className="d-flex gap-2">
                  <Button
                    variant="outline-primary"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-custom"
                  >
                    <i className="bi bi-arrow-clockwise me-1"></i>
                    Cambiar Imagen
                  </Button>
                  <Button
                    variant="outline-danger"
                    onClick={handleRemoveImage}
                    className="btn-custom"
                  >
                    <i className="bi bi-trash me-1"></i>
                    Eliminar
                  </Button>
                </div>
              )}

              <Alert variant="info" className="mt-3">
                <i className="bi bi-lightbulb me-2"></i>
                <strong>Consejos para una buena firma:</strong>
                <ul className="mb-0 mt-2 small">
                  <li>Usa una imagen de alta resolución</li>
                  <li>Fondo transparente o blanco</li>
                  <li>Formato PNG para mejor calidad</li>
                  <li>Tamaño recomendado: 300x100 píxeles</li>
                </ul>
              </Alert>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card>
            <Card.Header className="bg-success text-white">
              <h5 className="mb-0">
                <i className="bi bi-eye me-2"></i>
                Vista Previa
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="text-center mb-3">
                <h6 className="text-muted">
                  {data.subtitle || 'Subtítulo de la firma'}
                </h6>
              </div>
              
              {renderSignaturePreview()}
              
              <div className="mt-3">
                <div className="border-top pt-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <small className="text-muted">Línea de firma</small>
                      <div className="border-bottom" style={{ width: '200px', marginTop: '5px' }}></div>
                    </div>
                    <div className="text-end">
                      <small className="text-muted">Fecha: _______________</small>
                    </div>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <div className="mt-3">
        <Alert variant="warning" className="mb-0">
          <i className="bi bi-exclamation-triangle me-2"></i>
          <strong>Importante:</strong> Asegúrate de que la firma o sello sea legible y profesional. 
          Esta sección aparecerá al final del informe generado.
        </Alert>
      </div>
    </div>
  );
};

export default SignatureSection;
