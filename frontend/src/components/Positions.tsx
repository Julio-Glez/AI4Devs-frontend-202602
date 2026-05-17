import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Container, Row, Col, Form, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { getAllPositions } from '../services/positionService';

interface Position {
    id: number;
    title: string;
    status: string;
    location: string;
    applicationDeadline: string | null;
    employmentType: string | null;
    companyName: string;
}

const STATUS_BADGE: Record<string, string> = {
    Open: 'success',
    Draft: 'secondary',
    Closed: 'danger',
    Filled: 'primary',
};

function formatDeadline(iso: string | null): string {
    if (!iso) return 'Sin fecha límite';
    const d = new Date(iso);
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const Positions: React.FC = () => {
    const navigate = useNavigate();
    const [positions, setPositions] = useState<Position[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [titleFilter, setTitleFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        getAllPositions()
            .then(setPositions)
            .catch((err: Error) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    const filtered = positions.filter(p => {
        const matchTitle = p.title.toLowerCase().includes(titleFilter.toLowerCase());
        const matchStatus = !statusFilter || p.status === statusFilter;
        return matchTitle && matchStatus;
    });

    const uniqueStatuses = Array.from(new Set(positions.map(p => p.status)));

    return (
        <Container className="mt-5">
            <h2 className="text-center mb-4">Posiciones</h2>

            <Row className="mb-4 g-2">
                <Col xs={12} md={6}>
                    <Form.Control
                        type="text"
                        placeholder="Buscar por título"
                        value={titleFilter}
                        onChange={e => setTitleFilter(e.target.value)}
                    />
                </Col>
                <Col xs={12} md={6}>
                    <Form.Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                        <option value="">Todos los estados</option>
                        {uniqueStatuses.map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </Form.Select>
                </Col>
            </Row>

            {loading && (
                <div className="text-center py-5">
                    <Spinner animation="border" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </Spinner>
                </div>
            )}

            {error && (
                <Alert variant="danger">{error}</Alert>
            )}

            {!loading && !error && filtered.length === 0 && (
                <Alert variant="info">No hay posiciones disponibles.</Alert>
            )}

            {!loading && !error && (
                <Row>
                    {filtered.map(position => (
                        <Col xs={12} md={4} key={position.id} className="mb-4">
                            <Card className="shadow-sm h-100">
                                <Card.Body className="d-flex flex-column">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <Card.Title className="mb-0">{position.title}</Card.Title>
                                        <Badge bg={STATUS_BADGE[position.status] ?? 'secondary'}>
                                            {position.status}
                                        </Badge>
                                    </div>
                                    <Card.Text as="div" className="flex-grow-1">
                                        <div><strong>Empresa:</strong> {position.companyName}</div>
                                        <div><strong>Ubicación:</strong> {position.location}</div>
                                        <div><strong>Fecha límite:</strong> {formatDeadline(position.applicationDeadline)}</div>
                                        {position.employmentType && (
                                            <div><strong>Tipo de contrato:</strong> {position.employmentType}</div>
                                        )}
                                    </Card.Text>
                                    <div className="d-flex justify-content-between mt-3">
                                        <Button
                                            variant="primary"
                                            onClick={() => navigate(`/positions/${position.id}`)}
                                        >
                                            Ver proceso
                                        </Button>
                                        <Button variant="secondary">Editar</Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </Container>
    );
};

export default Positions;
