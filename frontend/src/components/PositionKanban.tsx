import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  DragEndEvent,
  DragStartEvent,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Alert, Spinner } from 'react-bootstrap';
import { ArrowLeft } from 'react-bootstrap-icons';
import {
  getPositionInterviewFlow,
  getPositionCandidates,
  updateCandidateStage,
} from '../services/positionService';
import './PositionKanban.css';

interface InterviewStep {
  id: number;
  name: string;
  orderIndex: number;
  interviewFlowId: number;
  interviewTypeId: number;
}

interface Candidate {
  id: number;
  applicationId: number;
  fullName: string;
  currentInterviewStep: string;
  averageScore: number;
}

interface InterviewFlowResponse {
  interviewFlow: {
    positionName: string;
    interviewFlow: {
      id: number;
      description: string | null;
      interviewSteps: InterviewStep[];
    };
  };
}

function ScoreDots({ score }: { score: number }) {
  return (
    <div className="score-dots" aria-label={`Score: ${score} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={`score-dot ${i < score ? 'filled' : 'empty'}`} />
      ))}
    </div>
  );
}

function CandidateCard({ candidate }: { candidate: Candidate }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `candidate-${candidate.applicationId}`,
    data: { candidate },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="candidate-card"
      {...listeners}
      {...attributes}
    >
      <div className="candidate-name">{candidate.fullName}</div>
      <ScoreDots score={candidate.averageScore} />
    </div>
  );
}

function KanbanColumn({ step, candidates }: { step: InterviewStep; candidates: Candidate[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: `column-${step.id}` });

  return (
    <div ref={setNodeRef} className={`kanban-column${isOver ? ' drag-over' : ''}`}>
      <div className="column-header">{step.name}</div>
      <div className="column-body">
        {candidates.map((candidate) => (
          <CandidateCard key={candidate.applicationId} candidate={candidate} />
        ))}
        {candidates.length === 0 && (
          <div className="column-empty">No candidates</div>
        )}
      </div>
    </div>
  );
}

const PositionKanban: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [positionName, setPositionName] = useState('');
  const [steps, setSteps] = useState<InterviewStep[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dragError, setDragError] = useState<string | null>(null);
  const [activeCandidate, setActiveCandidate] = useState<Candidate | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  );

  useEffect(() => {
    if (!id) return;
    const positionId = parseInt(id, 10);
    setLoading(true);
    setError(null);

    Promise.all([
      getPositionInterviewFlow(positionId),
      getPositionCandidates(positionId),
    ])
      .then(([flowData, candidatesData]: [InterviewFlowResponse, Candidate[]]) => {
        const { positionName: name, interviewFlow } = flowData.interviewFlow;
        setPositionName(name);
        const sortedSteps = [...interviewFlow.interviewSteps].sort(
          (a, b) => a.orderIndex - b.orderIndex
        );
        setSteps(sortedSteps);
        setCandidates(candidatesData);
      })
      .catch(() => setError('Failed to load position data. Please try again.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDragStart = (event: DragStartEvent) => {
    const candidateData = event.active.data.current?.candidate as Candidate;
    setActiveCandidate(candidateData ?? null);
    setDragError(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveCandidate(null);
    const { active, over } = event;
    if (!over) return;

    const candidateData = active.data.current?.candidate as Candidate;
    if (!candidateData) return;

    const targetStepId = (over.id as string).replace('column-', '');
    const targetStep = steps.find((s) => s.id.toString() === targetStepId);
    if (!targetStep || targetStep.name === candidateData.currentInterviewStep) return;

    const previousStep = candidateData.currentInterviewStep;

    setCandidates((prev) =>
      prev.map((c) =>
        c.applicationId === candidateData.applicationId
          ? { ...c, currentInterviewStep: targetStep.name }
          : c
      )
    );

    updateCandidateStage(candidateData.id, candidateData.applicationId, targetStep.id).catch(() => {
      setCandidates((prev) =>
        prev.map((c) =>
          c.applicationId === candidateData.applicationId
            ? { ...c, currentInterviewStep: previousStep }
            : c
        )
      );
      setDragError('Failed to move candidate. Please try again.');
    });
  };

  if (loading) {
    return (
      <div className="kanban-loading">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return (
      <div className="kanban-error">
        <Alert variant="danger">{error}</Alert>
      </div>
    );
  }

  return (
    <div className="kanban-page">
      <div className="kanban-header">
        <button className="back-button" onClick={() => navigate('/positions')} aria-label="Back to positions">
          <ArrowLeft size={20} />
        </button>
        <h1 className="kanban-title">{positionName}</h1>
      </div>

      {dragError && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => setDragError(null)}
          className="mx-3 mb-3"
        >
          {dragError}
        </Alert>
      )}

      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="kanban-board">
          {steps.map((step) => (
            <KanbanColumn
              key={step.id}
              step={step}
              candidates={candidates.filter((c) => c.currentInterviewStep === step.name)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeCandidate && (
            <div className="candidate-card dragging-overlay">
              <div className="candidate-name">{activeCandidate.fullName}</div>
              <ScoreDots score={activeCandidate.averageScore} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

export default PositionKanban;
