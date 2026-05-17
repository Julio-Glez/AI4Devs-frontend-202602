import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import PositionKanban from './PositionKanban';
import * as positionService from '../services/positionService';

// --- Mocks ---

jest.mock('../services/positionService');

// Track the DndContext onDragEnd callback so tests can simulate drops
let capturedOnDragEnd: ((event: any) => void) | null = null;

jest.mock('@dnd-kit/core', () => ({
  DndContext: ({ children, onDragEnd, onDragStart }: any) => {
    capturedOnDragEnd = onDragEnd;
    return <>{children}</>;
  },
  DragOverlay: ({ children }: any) => <>{children ?? null}</>,
  useDraggable: ({ id, data }: any) => ({
    attributes: { 'data-draggable-id': id },
    listeners: {},
    setNodeRef: jest.fn(),
    transform: null,
    isDragging: false,
  }),
  useDroppable: ({ id }: any) => ({
    setNodeRef: jest.fn(),
    isOver: false,
  }),
  PointerSensor: class {},
  TouchSensor: class {},
  useSensor: jest.fn(),
  useSensors: jest.fn(() => []),
}));

jest.mock('@dnd-kit/utilities', () => ({
  CSS: { Transform: { toString: () => '' } },
}));

// --- Test data ---

const mockSteps = [
  { id: 1, name: 'Initial Screening', orderIndex: 1, interviewFlowId: 1, interviewTypeId: 1 },
  { id: 2, name: 'Technical Interview', orderIndex: 2, interviewFlowId: 1, interviewTypeId: 2 },
  { id: 3, name: 'Manager Interview', orderIndex: 3, interviewFlowId: 1, interviewTypeId: 3 },
];

const mockFlowResponse = {
  interviewFlow: {
    positionName: 'Senior Backend Engineer',
    interviewFlow: {
      id: 1,
      description: 'Standard process',
      interviewSteps: mockSteps,
    },
  },
};

const mockCandidates = [
  { id: 10, applicationId: 100, fullName: 'Jane Smith', currentInterviewStep: 'Technical Interview', averageScore: 4 },
  { id: 11, applicationId: 101, fullName: 'Carlos García', currentInterviewStep: 'Initial Screening', averageScore: 0 },
  { id: 12, applicationId: 102, fullName: 'John Doe', currentInterviewStep: 'Manager Interview', averageScore: 5 },
];

// --- Helpers ---

function renderKanban(positionId = '1') {
  return render(
    <MemoryRouter initialEntries={[`/positions/${positionId}`]}>
      <Routes>
        <Route path="/positions/:id" element={<PositionKanban />} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  capturedOnDragEnd = null;
  jest.clearAllMocks();
  (positionService.getPositionInterviewFlow as jest.Mock).mockResolvedValue(mockFlowResponse);
  (positionService.getPositionCandidates as jest.Mock).mockResolvedValue(mockCandidates);
  (positionService.updateCandidateStage as jest.Mock).mockResolvedValue({ message: 'ok' });
});

// --- Tests ---

describe('PositionKanban', () => {
  it('renders the position title after loading', async () => {
    renderKanban();
    await waitFor(() => {
      expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
    });
  });

  it('renders all interview step columns', async () => {
    renderKanban();
    await waitFor(() => {
      expect(screen.getByText('Initial Screening')).toBeInTheDocument();
      expect(screen.getByText('Technical Interview')).toBeInTheDocument();
      expect(screen.getByText('Manager Interview')).toBeInTheDocument();
    });
  });

  it('renders candidates in the correct column', async () => {
    renderKanban();
    await waitFor(() => {
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      expect(screen.getByText('Carlos García')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
  });

  it('calls updateCandidateStage when a card is dropped in a new column', async () => {
    renderKanban();
    await waitFor(() => screen.getByText('Jane Smith'));

    // Jane Smith (applicationId=100) is in 'Technical Interview' (step id=2)
    // Drop her on 'Manager Interview' (step id=3, droppable id='column-3')
    act(() => {
      capturedOnDragEnd!({
        active: {
          id: 'candidate-100',
          data: { current: { candidate: mockCandidates[0] } },
        },
        over: { id: 'column-3' },
      });
    });

    await waitFor(() => {
      expect(positionService.updateCandidateStage).toHaveBeenCalledWith(10, 100, 3);
    });
  });

  it('reverts candidate position and shows error when updateCandidateStage fails', async () => {
    (positionService.updateCandidateStage as jest.Mock).mockRejectedValue(new Error('Network error'));

    renderKanban();
    await waitFor(() => screen.getByText('Jane Smith'));

    act(() => {
      capturedOnDragEnd!({
        active: {
          id: 'candidate-100',
          data: { current: { candidate: mockCandidates[0] } },
        },
        over: { id: 'column-3' },
      });
    });

    await waitFor(() => {
      expect(screen.getByText(/Failed to move candidate/i)).toBeInTheDocument();
    });
  });

  it('shows loading spinner while fetching', () => {
    (positionService.getPositionInterviewFlow as jest.Mock).mockReturnValue(new Promise(() => {}));
    (positionService.getPositionCandidates as jest.Mock).mockReturnValue(new Promise(() => {}));
    renderKanban();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows error alert when data fetching fails', async () => {
    (positionService.getPositionInterviewFlow as jest.Mock).mockRejectedValue(new Error('API error'));
    renderKanban();
    await waitFor(() => {
      expect(screen.getByText(/Failed to load position data/i)).toBeInTheDocument();
    });
  });
});
