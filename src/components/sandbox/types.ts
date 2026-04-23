export type ColorKey = 'red' | 'blue' | 'green' | 'slate';

export interface PersonaIdentity {
  name: string;
  kicker: string;
  description: string;
  demographics: string;
}

export interface SpiralStep {
  step: number;
  text: string;
}

export interface Persona {
  id: string;
  cohort: 'CET' | 'PET';
  initials: string;
  colorKey: ColorKey;
  identity: PersonaIdentity;
  influences: string[];
  livedExperience: string;
  behaviours: string[];
  barriers: string[];
  motivations: string[];
  goals: string[];
  habits: string[];
  spiral: SpiralStep[];
}

export interface Attachment {
  type: 'image' | 'figma';
  data: string;       // base64 PNG
  filename: string;
}

export interface Message {
  role: 'user' | 'assistant';
  personaId?: string; // set on assistant messages
  content: string;
  attachments?: Attachment[];
}

export interface Conversation {
  id: string;
  type: 'chat' | 'focus-group';
  personaIds: string[];
  title: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
}

// Color token lookup
export const COLOR_MAP: Record<ColorKey, { bg: string; text: string }> = {
  red:   { bg: 'rgba(218,41,28,0.1)',    text: 'var(--text-brand)' },
  blue:  { bg: 'rgba(96,165,250,0.12)', text: '#3b82f6' },
  green: { bg: 'rgba(52,211,153,0.12)', text: '#10b981' },
  slate: { bg: 'rgba(0,0,0,0.06)',      text: 'rgba(0,0,0,0.5)' },
};
