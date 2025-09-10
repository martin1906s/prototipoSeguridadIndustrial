import React, { useState, useRef } from 'react';
import { Button, Form, Modal, Table, Row, Col } from 'react-bootstrap';

const HeaderTable = ({ data, onUpdate }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingCell, setEditingCell] = useState(null);
  const [cellContent, setCellContent] = useState('');
  const [cellType, setCellType] = useState('text');
  const fileInputRef = useRef(null);

  const initializeTable = () => {
    const cells = [];
    for (let row = 0; row < data.rows; row++) {
      cells[row] = [];
      for (let col = 0; col < data.cols; col++) {
        cells[row][col] = {
          content: '',
          type: 'text',
          rowspan: 1,
          colspan: 1,
          image: null
        };
      }
    }
    onUpdate({ ...data, cells });
  };

  const handleCellClick = (row, col) => {
    const cell = data.cells[row]?.[col];
    if (cell) {
      setEditingCell({ row, col });
      setCellContent(cell.content || '');
      setCellType(cell.type || 'text');
      setShowModal(true);
    }
  };

  const handleSaveCell = () => {
    if (editingCell) {
      const newCells = [...data.cells];
      if (!newCells[editingCell.row]) {
        newCells[editingCell.row] = [];
      }
      newCells[editingCell.row][editingCell.col] = {
        ...newCells[editingCell.row][editingCell.col],
        content: cellContent,
        type: cellType
      };
      onUpdate({ ...data, cells: newCells });
    }
    setShowModal(false);
    setEditingCell(null);
    setCellContent('');
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file && editingCell) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newCells = [...data.cells];
        if (!newCells[editingCell.row]) {
          newCells[editingCell.row] = [];
        }
        newCells[editingCell.row][editingCell.col] = {
          ...newCells[editingCell.row][editingCell.col],
          content: '',
          type: 'image',
          image: e.target.result
        };
        onUpdate({ ...data, cells: newCells });
        setShowModal(false);
        setEditingCell(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMergeCells = (direction) => {
    if (editingCell) {
      const newCells = [...data.cells];
      const cell = newCells[editingCell.row][editingCell.col];
      
      if (direction === 'row' && editingCell.row < data.rows - 1) {
        cell.rowspan = Math.min(cell.rowspan + 1, data.rows - editingCell.row);
      } else if (direction === 'col' && editingCell.col < data.cols - 1) {
        cell.colspan = Math.min(cell.colspan + 1, data.cols - editingCell.col);
      }
      
      onUpdate({ ...data, cells: newCells });
    }
  };

  const renderTable = () => {
    if (!data.cells || data.cells.length === 0) {
      return <div className="text-center text-muted py-4">Haz clic en "Crear Tabla" para comenzar</div>;
    }

    return (
      <Table className="table-custom">
        <tbody>
          {Array.from({ length: data.rows }, (_, rowIndex) => (
            <tr key={rowIndex}>
              {Array.from({ length: data.cols }, (_, colIndex) => {
                const cell = data.cells[rowIndex]?.[colIndex];
                if (!cell) return <td key={colIndex}></td>;
                
                // Verificar si esta celda está siendo ocupada por una celda combinada
                let isOccupied = false;
                for (let r = 0; r < rowIndex; r++) {
                  for (let c = 0; c < data.cols; c++) {
                    const checkCell = data.cells[r]?.[c];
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
                    className="cell-editor"
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                    style={{ 
                      minWidth: `${200 * cell.colspan}px`,
                      minHeight: `${60 * cell.rowspan}px`,
                      position: 'relative'
                    }}
                  >
                    <div className="cell-content">
                      {cell.type === 'image' && cell.image ? (
                        <img 
                          src={cell.image} 
                          alt="Imagen" 
                          className="cell-image"
                          style={{ maxWidth: '100%', maxHeight: '100%' }}
                        />
                      ) : (
                        <div style={{ minHeight: '20px' }}>
                          {cell.content || 'Haz clic para editar'}
                        </div>
                      )}
                    </div>
                    {cell.rowspan > 1 || cell.colspan > 1 ? (
                      <div className="position-absolute top-0 end-0 p-1">
                        <small className="badge bg-primary">
                          {cell.rowspan}×{cell.colspan}
                        </small>
                      </div>
                    ) : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </Table>
    );
  };

  return (
    <div className="section-card">
      <h3 className="section-title">
        <i className="bi bi-table"></i>
        Tabla de Encabezado Personalizable
      </h3>
      
      <div className="custom-table-builder">
        <div className="table-controls">
          <Form.Group as={Row} className="mb-3">
            <Col sm={3}>
              <Form.Label>Filas:</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max="10"
                value={data.rows}
                onChange={(e) => onUpdate({ ...data, rows: parseInt(e.target.value) || 1 })}
                className="form-control-custom"
              />
            </Col>
            <Col sm={3}>
              <Form.Label>Columnas:</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max="10"
                value={data.cols}
                onChange={(e) => onUpdate({ ...data, cols: parseInt(e.target.value) || 1 })}
                className="form-control-custom"
              />
            </Col>
            <Col sm={6} className="d-flex align-items-end">
              <Button
                variant="primary"
                onClick={initializeTable}
                className="btn-custom btn-primary-custom me-2"
              >
                <i className="bi bi-plus-circle me-1"></i>
                Crear Tabla
              </Button>
              <Button
                variant="outline-secondary"
                onClick={() => onUpdate({ ...data, cells: [] })}
                className="btn-custom"
              >
                <i className="bi bi-trash me-1"></i>
                Limpiar
              </Button>
            </Col>
          </Form.Group>
        </div>

        <div className="table-preview">
          {renderTable()}
        </div>
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Editar Celda</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Tipo de contenido:</Form.Label>
              <Form.Select
                value={cellType}
                onChange={(e) => setCellType(e.target.value)}
                className="form-control-custom"
              >
                <option value="text">Texto</option>
                <option value="image">Imagen</option>
              </Form.Select>
            </Form.Group>

            {cellType === 'text' ? (
              <Form.Group className="mb-3">
                <Form.Label>Contenido:</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  value={cellContent}
                  onChange={(e) => setCellContent(e.target.value)}
                  placeholder="Escribe el contenido de la celda..."
                  className="form-control-custom"
                />
              </Form.Group>
            ) : (
              <Form.Group className="mb-3">
                <Form.Label>Subir Imagen:</Form.Label>
                <Form.Control
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  className="form-control-custom"
                />
              </Form.Group>
            )}

            <div className="d-flex gap-2">
              <Button
                variant="outline-primary"
                onClick={() => handleMergeCells('row')}
                className="btn-custom"
                disabled={!editingCell}
              >
                <i className="bi bi-arrow-down me-1"></i>
                Combinar Fila
              </Button>
              <Button
                variant="outline-primary"
                onClick={() => handleMergeCells('col')}
                className="btn-custom"
                disabled={!editingCell}
              >
                <i className="bi bi-arrow-right me-1"></i>
                Combinar Columna
              </Button>
            </div>
          </Form>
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
            onClick={handleSaveCell}
            className="btn-custom btn-primary-custom"
            disabled={cellType === 'text' && !cellContent.trim()}
          >
            Guardar
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default HeaderTable;
