import React, { useState, useRef } from 'react';
import { Button, Form, Card, Row, Col, Modal, Alert } from 'react-bootstrap';

const ReportSections = ({ data, onUpdate }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [sectionData, setSectionData] = useState({
    subtitle: '',
    text: '',
    images: [],
    layout: 'text-image' // text-image, image-text, text-only, image-only
  });
  const [isRecording, setIsRecording] = useState(false);
  const [recordingText, setRecordingText] = useState('');
  const fileInputRef = useRef(null);

  const handleAddSection = () => {
    setSectionData({
      subtitle: '',
      text: '',
      images: [],
      layout: 'text-image'
    });
    setEditingSection(null);
    setShowModal(true);
  };

  const handleEditSection = (index) => {
    setSectionData({ ...data[index] });
    setEditingSection(index);
    setShowModal(true);
  };

  const handleSaveSection = () => {
    if (sectionData.subtitle.trim()) {
      const newSections = [...data];
      if (editingSection !== null) {
        newSections[editingSection] = { ...sectionData };
      } else {
        newSections.push({ ...sectionData });
      }
      onUpdate(newSections);
      setShowModal(false);
      setSectionData({ subtitle: '', text: '', images: [], layout: 'text-image' });
      setEditingSection(null);
    }
  };

  const handleRemoveSection = (index) => {
    const newSections = data.filter((_, i) => i !== index);
    onUpdate(newSections);
  };

  const handleImageUpload = (event) => {
    const files = Array.from(event.target.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const newImages = [...sectionData.images, {
            id: Date.now() + Math.random(),
            src: e.target.result,
            name: file.name,
            size: file.size
          }];
          setSectionData({ ...sectionData, images: newImages });
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleRemoveImage = (imageId) => {
    const newImages = sectionData.images.filter(img => img.id !== imageId);
    setSectionData({ ...sectionData, images: newImages });
  };

  const handleVoiceToText = () => {
    setIsRecording(true);
    
    setTimeout(() => {
      const sampleTexts = [
        "Durante la inspección se identificaron varios puntos críticos que requieren atención inmediata para garantizar la seguridad del personal y el cumplimiento de las normativas vigentes.",
        "Los equipos de protección personal se encuentran en buen estado y son utilizados correctamente por el personal, cumpliendo con los estándares establecidos.",
        "Se observó que las señalizaciones de seguridad están correctamente instaladas y son visibles en todas las áreas de trabajo.",
        "Las condiciones de iluminación y ventilación en el área de trabajo son adecuadas y cumplen con los requisitos mínimos establecidos por la normativa.",
        "Se recomienda implementar medidas adicionales de seguridad en las áreas de mayor riesgo identificadas durante la evaluación."
      ];
      
      const randomText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
      setRecordingText(randomText);
      setIsRecording(false);
    }, 2000);
  };

  const handleApplyVoiceText = () => {
    if (recordingText.trim()) {
      const newText = sectionData.text ? sectionData.text + '\n\n' + recordingText : recordingText;
      setSectionData({ ...sectionData, text: newText });
      setRecordingText('');
    }
  };

  const moveSection = (index, direction) => {
    const newSections = [...data];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (newIndex >= 0 && newIndex < newSections.length) {
      [newSections[index], newSections[newIndex]] = [newSections[newIndex], newSections[index]];
      onUpdate(newSections);
    }
  };

  const renderSectionPreview = (section, index) => {
    return (
      <Card key={index} className="mb-3 border-0 shadow-sm">
        <Card.Header className="bg-light d-flex justify-content-between align-items-center">
          <h6 className="mb-0 text-primary">
            <i className="bi bi-file-text me-2"></i>
            Sección {index + 1}: {section.subtitle}
          </h6>
          <div className="d-flex gap-1">
            <Button
              variant="outline-primary"
              size="sm"
              onClick={() => moveSection(index, 'up')}
              disabled={index === 0}
              className="btn-custom"
            >
              <i className="bi bi-arrow-up"></i>
            </Button>
            <Button
              variant="outline-primary"
              size="sm"
              onClick={() => moveSection(index, 'down')}
              disabled={index === data.length - 1}
              className="btn-custom"
            >
              <i className="bi bi-arrow-down"></i>
            </Button>
            <Button
              variant="outline-warning"
              size="sm"
              onClick={() => handleEditSection(index)}
              className="btn-custom"
            >
              <i className="bi bi-pencil"></i>
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              onClick={() => handleRemoveSection(index)}
              className="btn-custom"
            >
              <i className="bi bi-trash"></i>
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="preview-content">
            <h5 className="text-primary mb-3">{section.subtitle}</h5>
            
            {section.layout === 'text-image' && (
              <div className="row">
                <div className="col-md-6">
                  <p className="mb-3">{section.text}</p>
                </div>
                <div className="col-md-6">
                  {section.images.map((img, imgIndex) => (
                    <img
                      key={img.id}
                      src={img.src}
                      alt={`Imagen ${imgIndex + 1}`}
                      className="img-fluid rounded mb-2 preview-image"
                      style={{ maxHeight: '200px', objectFit: 'cover' }}
                    />
                  ))}
                </div>
              </div>
            )}
            
            {section.layout === 'image-text' && (
              <div className="row">
                <div className="col-md-6">
                  {section.images.map((img, imgIndex) => (
                    <img
                      key={img.id}
                      src={img.src}
                      alt={`Imagen ${imgIndex + 1}`}
                      className="img-fluid rounded mb-2 preview-image"
                      style={{ maxHeight: '200px', objectFit: 'cover' }}
                    />
                  ))}
                </div>
                <div className="col-md-6">
                  <p className="mb-3">{section.text}</p>
                </div>
              </div>
            )}
            
            {section.layout === 'text-only' && (
              <p className="mb-3">{section.text}</p>
            )}
            
            {section.layout === 'image-only' && (
              <div className="row">
                {section.images.map((img, imgIndex) => (
                  <div key={img.id} className="col-md-4 mb-3">
                    <img
                      src={img.src}
                      alt={`Imagen ${imgIndex + 1}`}
                      className="img-fluid rounded preview-image"
                      style={{ maxHeight: '200px', objectFit: 'cover' }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card.Body>
      </Card>
    );
  };

  return (
    <div className="section-card">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="section-title mb-0">
          <i className="bi bi-collection"></i>
          Secciones del Informe
        </h3>
        <Button
          variant="success"
          onClick={handleAddSection}
          className="btn-custom btn-success-custom"
        >
          <i className="bi bi-plus-circle me-1"></i>
          Agregar Sección
        </Button>
      </div>

      {data.length === 0 ? (
        <div className="text-center text-muted py-5">
          <i className="bi bi-file-plus fs-1"></i>
          <p className="mt-3">No hay secciones agregadas aún</p>
          <p className="small">Haz clic en "Agregar Sección" para comenzar</p>
        </div>
      ) : (
        <div className="sections-list">
          {data.map((section, index) => renderSectionPreview(section, index))}
        </div>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingSection !== null ? 'Editar Sección' : 'Nueva Sección'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col lg={8}>
              <Form.Group className="mb-3">
                <Form.Label>Subtítulo de la sección:</Form.Label>
                <Form.Control
                  type="text"
                  value={sectionData.subtitle}
                  onChange={(e) => setSectionData({ ...sectionData, subtitle: e.target.value })}
                  placeholder="Ej: Evaluación de Riesgos, Equipos de Protección, Recomendaciones..."
                  className="form-control-custom"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Texto de la sección:</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={6}
                  value={sectionData.text}
                  onChange={(e) => setSectionData({ ...sectionData, text: e.target.value })}
                  placeholder="Escribe el contenido de esta sección..."
                  className="form-control-custom"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Diseño de la sección:</Form.Label>
                <Form.Select
                  value={sectionData.layout}
                  onChange={(e) => setSectionData({ ...sectionData, layout: e.target.value })}
                  className="form-control-custom"
                >
                  <option value="text-image">Texto + Imagen</option>
                  <option value="image-text">Imagen + Texto</option>
                  <option value="text-only">Solo Texto</option>
                  <option value="image-only">Solo Imágenes</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col lg={4}>
              <Card>
                <Card.Header className="bg-warning text-dark">
                  <h6 className="mb-0">
                    <i className="bi bi-mic me-2"></i>
                    Voz a Texto
                  </h6>
                </Card.Header>
                <Card.Body>
                  <div className="text-center mb-3">
                    <Button
                      variant={isRecording ? "danger" : "warning"}
                      onClick={handleVoiceToText}
                      disabled={isRecording}
                      className="voice-button"
                      style={{ 
                        width: '60px', 
                        height: '60px',
                        borderRadius: '50%'
                      }}
                    >
                      <i className={`bi ${isRecording ? 'bi-stop-circle' : 'bi-mic'}`}></i>
                    </Button>
                    <p className="mt-2 mb-0 small">
                      {isRecording ? 'Grabando...' : 'Grabar texto'}
                    </p>
                  </div>

                  {recordingText && (
                    <div className="mb-3">
                      <Form.Label className="small">Texto grabado:</Form.Label>
                      <div 
                        className="border rounded p-2 bg-light small"
                        style={{ 
                          minHeight: '80px', 
                          maxHeight: '120px', 
                          overflowY: 'auto'
                        }}
                      >
                        {recordingText}
                      </div>
                      <div className="d-flex gap-1 mt-2">
                        <Button
                          variant="success"
                          size="sm"
                          onClick={handleApplyVoiceText}
                          className="btn-custom btn-success-custom"
                        >
                          <i className="bi bi-check"></i>
                        </Button>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => setRecordingText('')}
                          className="btn-custom"
                        >
                          <i className="bi bi-x"></i>
                        </Button>
                      </div>
                    </div>
                  )}
                </Card.Body>
              </Card>

              <Card className="mt-3">
                <Card.Header className="bg-info text-white">
                  <h6 className="mb-0">
                    <i className="bi bi-image me-2"></i>
                    Imágenes
                  </h6>
                </Card.Header>
                <Card.Body>
                  <div className="image-upload-area" onClick={() => fileInputRef.current?.click()}>
                    <i className="bi bi-cloud-upload fs-1 text-primary"></i>
                    <p className="mb-0">Haz clic para subir imágenes</p>
                    <small className="text-muted">o arrastra y suelta aquí</small>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                  />

                  {sectionData.images.length > 0 && (
                    <div className="mt-3">
                      <h6 className="small">Imágenes subidas:</h6>
                      <div className="row">
                        {sectionData.images.map((img) => (
                          <div key={img.id} className="col-6 mb-2">
                            <div className="position-relative">
                              <img
                                src={img.src}
                                alt={img.name}
                                className="img-fluid rounded"
                                style={{ maxHeight: '80px', objectFit: 'cover', width: '100%' }}
                              />
                              <Button
                                variant="danger"
                                size="sm"
                                className="position-absolute top-0 end-0"
                                style={{ transform: 'translate(50%, -50%)' }}
                                onClick={() => handleRemoveImage(img.id)}
                              >
                                <i className="bi bi-x"></i>
                              </Button>
                            </div>
                            <small className="text-muted d-block">{img.name}</small>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowModal(false)}
            className="btn-custom"
          >
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={handleSaveSection}
            disabled={!sectionData.subtitle.trim()}
            className="btn-custom btn-primary-custom"
          >
            {editingSection !== null ? 'Actualizar' : 'Agregar'} Sección
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ReportSections;
