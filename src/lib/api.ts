import type { Agent } from './types';

async function handleResponse(res: Response) {
  const text = await res.text();
  try {
    const json = text ? JSON.parse(text) : null;
    if (!res.ok) throw json || new Error(res.statusText);
    return json;
  } catch (err) {
    if (!res.ok) throw new Error(res.statusText);
    return text;
  }
}

export async function createAgent(agentData: Omit<Agent, 'id' | 'user_id' | 'created_at' | 'updated_at'>) {
  // Sends the create request to a backend API that is expected to persist to Postgres.
  // The backend must handle authentication (session cookie / token) and attach user_id server-side.
  const res = await fetch('/api/agents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(agentData),
  });
  return handleResponse(res);
}

export async function updateAgent(id: string, agentData: Partial<Agent>) {
  const res = await fetch(`/api/agents/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(agentData),
  });
  return handleResponse(res);
}

export async function deleteAgent(id: string) {
  const res = await fetch(`/api/agents/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}

export async function getAgents() {
  const res = await fetch('/api/agents');
  return handleResponse(res);
}

export async function getAgent(id: string) {
  const res = await fetch(`/api/agents/${encodeURIComponent(id)}`);
  return handleResponse(res);
}

export async function previewVoice(voiceSettings: {
  voice_model: string;
  voice_pitch: number;
  voice_speed: number;
  voice_tone: number;
  voice_accent: string;
}) {
  console.log('Previewing voice with settings:', voiceSettings);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, message: 'Voice preview generated' });
    }, 1000);
  });
}

export async function testAgent(agentId: string, message: string) {
  console.log('Testing agent:', agentId, 'with message:', message);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        text: 'This is a test response from the voice agent.',
        audio_url: 'mock-audio-url'
      });
    }, 1500);
  });
}
