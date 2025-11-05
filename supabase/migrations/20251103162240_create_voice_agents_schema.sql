/*
  # Voice Agent Studio Database Schema

  ## Overview
  Creates the database structure for a voice agent management platform where users can create,
  customize, and test AI voice agents with full control over prompts, voice settings, and LLM configuration.

  ## New Tables

  ### `agents`
  Stores all voice agent configurations created by users
  - `id` (uuid, primary key) - Unique identifier for each agent
  - `user_id` (uuid) - Reference to the user who created the agent (auth.users)
  - `name` (text) - Display name of the agent
  - `description` (text) - Brief description of the agent's purpose
  - `avatar_url` (text, nullable) - URL to agent's avatar image
  - `system_prompt` (text) - Core instructions defining agent behavior
  - `first_message` (text) - Initial greeting message
  - `voice_model` (text) - Selected voice model identifier
  - `voice_pitch` (integer) - Voice pitch setting (0-100)
  - `voice_speed` (integer) - Voice speed setting (0-100)
  - `voice_tone` (integer) - Voice tone setting (0-100)
  - `voice_accent` (text) - Selected accent identifier
  - `llm_model` (text) - Selected LLM model (GPT-4, Claude, etc.)
  - `llm_temperature` (decimal) - LLM temperature setting (0-2)
  - `llm_max_tokens` (integer) - Maximum tokens for LLM responses
  - `created_at` (timestamptz) - Timestamp of creation
  - `updated_at` (timestamptz) - Timestamp of last update

  ### `api_keys`
  Stores API keys for external service integrations
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid) - Reference to the user
  - `key_name` (text) - Descriptive name for the API key
  - `key_value` (text) - Encrypted API key value
  - `service` (text) - Service name (OpenAI, ElevenLabs, etc.)
  - `created_at` (timestamptz) - Timestamp of creation

  ## Security
  - Enable RLS on all tables
  - Users can only access their own agents and API keys
  - All policies check authentication and ownership

  ## Important Notes
  - API keys should be encrypted at the application level before storage
  - Voice and LLM settings use sensible defaults for new agents
  - Timestamps are automatically managed with triggers
*/

-- Create agents table
CREATE TABLE IF NOT EXISTS agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  avatar_url text,
  system_prompt text NOT NULL DEFAULT 'You are a helpful AI voice assistant.',
  first_message text NOT NULL DEFAULT 'Hello! How can I help you today?',
  voice_model text NOT NULL DEFAULT 'default',
  voice_pitch integer NOT NULL DEFAULT 50 CHECK (voice_pitch >= 0 AND voice_pitch <= 100),
  voice_speed integer NOT NULL DEFAULT 50 CHECK (voice_speed >= 0 AND voice_speed <= 100),
  voice_tone integer NOT NULL DEFAULT 50 CHECK (voice_tone >= 0 AND voice_tone <= 100),
  voice_accent text NOT NULL DEFAULT 'neutral',
  llm_model text NOT NULL DEFAULT 'gpt-4',
  llm_temperature decimal(3,2) NOT NULL DEFAULT 0.7 CHECK (llm_temperature >= 0 AND llm_temperature <= 2),
  llm_max_tokens integer NOT NULL DEFAULT 1000 CHECK (llm_max_tokens > 0),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create api_keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  key_name text NOT NULL,
  key_value text NOT NULL,
  service text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- RLS Policies for agents table
CREATE POLICY "Users can view own agents"
  ON agents FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own agents"
  ON agents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own agents"
  ON agents FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own agents"
  ON agents FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for api_keys table
CREATE POLICY "Users can view own api keys"
  ON api_keys FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own api keys"
  ON api_keys FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own api keys"
  ON api_keys FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own api keys"
  ON api_keys FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger to automatically update updated_at
CREATE TRIGGER update_agents_updated_at
  BEFORE UPDATE ON agents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_agents_user_id ON agents(user_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_agents_created_at ON agents(created_at DESC);
