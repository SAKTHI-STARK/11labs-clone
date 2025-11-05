export type Agent = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  avatar_url: string | null;
  system_prompt: string;
  first_message: string;
  voice_model: string;
  voice_pitch: number;
  voice_speed: number;
  voice_tone: number;
  voice_accent: string;
  llm_model: string;
  llm_temperature: number;
  llm_max_tokens: number;
  created_at: string;
  updated_at: string;
};

export type ApiKey = {
  id: string;
  user_id: string;
  key_name: string;
  key_value: string;
  service: string;
  created_at: string;
};
