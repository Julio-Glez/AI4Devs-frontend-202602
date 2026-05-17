const API_BASE = 'http://localhost:3010';

export async function getAllPositions() {
  const res = await fetch(`${API_BASE}/position`);
  if (!res.ok) throw new Error('Failed to fetch positions');
  return res.json();
}

export async function getPositionInterviewFlow(positionId) {
  const res = await fetch(`${API_BASE}/position/${positionId}/interviewflow`);
  if (!res.ok) throw new Error('Failed to fetch interview flow');
  return res.json();
}

export async function getPositionCandidates(positionId) {
  const res = await fetch(`${API_BASE}/position/${positionId}/candidates`);
  if (!res.ok) throw new Error('Failed to fetch candidates');
  return res.json();
}

// candidateId: candidate.id, applicationId: number, interviewStepId: number
export async function updateCandidateStage(candidateId, applicationId, interviewStepId) {
  const res = await fetch(`${API_BASE}/candidates/${candidateId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ applicationId, currentInterviewStep: interviewStepId }),
  });
  if (!res.ok) throw new Error('Failed to update candidate stage');
  return res.json();
}
