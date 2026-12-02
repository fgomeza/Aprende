// Hand-written to match supabase/migrations until the project is linked.
// Regenerate with: npm run db:types
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: { PostgrestVersion: '13.0.5' };
  public: {
    Tables: {
      profiles: {
        Row: { id: string; name: string; created_at: string };
        Insert: { id?: string; name: string; created_at?: string };
        Update: { id?: string; name?: string; created_at?: string };
        Relationships: [];
      };
      item_progress: {
        Row: { profile_id: string; pid: string; seen: number; missed: number; last: string | null };
        Insert: { profile_id: string; pid: string; seen?: number; missed?: number; last?: string | null };
        Update: { profile_id?: string; pid?: string; seen?: number; missed?: number; last?: string | null };
        Relationships: [];
      };
      answer_events: {
        Row: { id: number; profile_id: string; day: string; pid: string; ok: boolean; src: string };
        Insert: { profile_id: string; day: string; pid: string; ok: boolean; src: string };
        Update: { profile_id?: string; day?: string; pid?: string; ok?: boolean; src?: string };
        Relationships: [];
      };
      exams: {
        Row: {
          id: string;
          profile_id: string;
          day: string;
          topics: string[];
          points: number;
          max: number;
          nota: number;
          answers: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          day: string;
          topics: string[];
          points: number;
          max: number;
          nota: number;
          answers: Json;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['exams']['Insert']>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      record_answers: { Args: { p_profile: string; p_rows: Json }; Returns: undefined };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
