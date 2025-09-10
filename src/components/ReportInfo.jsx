import React, { useState } from 'react';
import { Button, Form, Table, Row, Col, Card } from 'react-bootstrap';

const ReportInfo = ({ data, onUpdate }) => {
  const [newField, setNewField] = useState({ title: '', text: '' });

  const handleAddField = () => {
    if (newField.title.trim() && newField.text.trim()) {
      const updatedFields = [...data.fields, { ...newField }];
      onUpdate({ ...data, fields: updatedFields });
      setNewField({ title: '', text: '' });
    }
  };

  const handleRemoveField = (index) => {
    const updatedFields = data.fields.filter((_, i) => i !== index);
    onUpdate({ ...data, fields: updatedFields });
  };

  const handleUpdateField = (index, field, value) => {
    const updatedFields = [...data.fields];
    updatedFields[index] = { ...updatedFields[index], [field]: value };
    onUpdate({ ...data, fields: updatedFields });
  };

  const renderPreviewTable = () => {
    if (data.fields.length === 0) {
      return (
        <div className="text-center text-muted py-4">
          <i className="bi bi-info-circle fs-1"></i>
          <p>Agrega campos para ver la vista previa de la tabla</p>
        </div>
      );
    }

    return (
      <Table className="table-custom">
        <tbody>
          <tr>
            <td 
              colSpan="2" 
              className="text-center fw-bold bg-primary text-white"
              style={{ fontSize: '1.1rem' }}
            >
              {data.title || 'Título del Informe'}
            </td>
          </tr>
          {data.fields.map((field, index) => (
            <tr key={index}>
              <td className="fw-bold bg-light" style={{ width: '30%' }}>
                {field.title}
              </td>
              <td>
                {field.text}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    );
  };

  return (
    <div className="section-card">
      <h3 className="section-title">
        <i className="bi bi-file-text"></i>
        Información del Informe
      </h3>

      <Row>
        <Col lg={6}>
          <Card className="h-100">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-gear me-2"></i>
                Configuración
              </h5>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Título de la tabla:</Form.Label>
                <Form.Control
                  type="text"
                  value={data.title}
                  onChange={(e) => onUpdate({ ...data, title: e.target.value })}
                  placeholder="Ej: Informe de Seguridad Industrial"
                  className="form-control-custom"
                />
              </Form.Group>

              <hr />

              <h6 className="text-primary mb-3">
                <i className="bi bi-plus-circle me-2"></i>
                Agregar Campo
              </h6>

              <Form.Group className="mb-2">
                <Form.Label>Título del campo:</Form.Label>
                <Form.Control
                  type="text"
                  value={newField.title}
                  onChange={(e) => setNewField({ ...newField, title: e.target.value })}
                  placeholder="Ej: Fecha, Inspector, Ubicación..."
                  className="form-control-custom"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Texto del campo:</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={newField.text}
                  onChange={(e) => setNewField({ ...newField, text: e.target.value })}
                  placeholder="Escribe el contenido del campo..."
                  className="form-control-custom"
                />
              </Form.Group>

              <Button
                variant="success"
                onClick={handleAddField}
                disabled={!newField.title.trim() || !newField.text.trim()}
                className="btn-custom btn-success-custom w-100"
              >
                <i className="bi bi-plus-circle me-1"></i>
                Agregar Campo
              </Button>

              {data.fields.length > 0 && (
                <>
                  <hr />
                  <h6 className="text-primary mb-3">
                    <i className="bi bi-list me-2"></i>
                    Campos Agregados ({data.fields.length})
                  </h6>
                  
                  <div className="fields-list" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {data.fields.map((field, index) => (
                      <Card key={index} className="mb-2 border-0 bg-light">
                        <Card.Body className="py-2">
                          <Row>
                            <Col sm={5}>
                              <Form.Control
                                type="text"
                                value={field.title}
                                onChange={(e) => handleUpdateField(index, 'title', e.target.value)}
                                className="form-control-custom form-control-sm"
                                placeholder="Título del campo"
                              />
                            </Col>
                            <Col sm={5}>
                              <Form.Control
                                type="text"
                                value={field.text}
                                onChange={(e) => handleUpdateField(index, 'text', e.target.value)}
                                className="form-control-custom form-control-sm"
                                placeholder="Texto del campo"
                              />
                            </Col>
                            <Col sm={2} className="text-end">
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleRemoveField(index)}
                                className="btn-custom"
                              >
                                <i className="bi bi-trash"></i>
                              </Button>
                            </Col>
                          </Row>
                        </Card.Body>
                      </Card>
                    ))}
                  </div>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="h-100">
            <Card.Header className="bg-success text-white">
              <h5 className="mb-0">
                <i className="bi bi-eye me-2"></i>
                Vista Previa
              </h5>
            </Card.Header>
            <Card.Body>
              {renderPreviewTable()}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {data.fields.length > 0 && (
        <div className="mt-3">
          <Button
            variant="outline-danger"
            onClick={() => onUpdate({ ...data, fields: [] })}
            className="btn-custom"
          >
            <i className="bi bi-trash me-1"></i>
            Limpiar Todos los Campos
          </Button>
        </div>
      )}
    </div>
  );
};

export default ReportInfo;
