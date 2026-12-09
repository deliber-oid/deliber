export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      topics: {
        Row: {
          id: string;
          file_number: string | null;
          department: string | null;
          title: string;
          description: string;
          resolution_url: string;
          civic_briefing: Json;
          memory_problem: string;
          memory_necessity: string;
          memory_objectives: string;
          memory_alternatives: string;
          technical_conclusions: string;
          memory_rectification: string;
          scope_note: string;
          integrity_code: string | null;
          integrity_issued_at: string | null;
          frozen_conclusions: string | null;
          conclusions_addenda: Json;
          close_requested_by: string | null;
          close_requested_at: string | null;
          close_confirmed_by: string | null;
          status: "draft" | "active" | "closed";
          created_at: string;
          starts_on: string | null;
          ends_on: string | null;
          opens_at: string | null;
          closes_at: string | null;
          opened_at: string | null;
          closed_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          file_number?: string | null;
          department?: string | null;
          title: string;
          description: string;
          resolution_url?: string;
          civic_briefing?: Json;
          memory_problem?: string;
          memory_necessity?: string;
          memory_objectives?: string;
          memory_alternatives?: string;
          technical_conclusions?: string;
          memory_rectification?: string;
          scope_note?: string;
          integrity_code?: string | null;
          integrity_issued_at?: string | null;
          frozen_conclusions?: string | null;
          conclusions_addenda?: Json;
          close_requested_by?: string | null;
          close_requested_at?: string | null;
          close_confirmed_by?: string | null;
          status?: "draft" | "active" | "closed";
          created_at?: string;
          starts_on?: string | null;
          ends_on?: string | null;
          opens_at?: string | null;
          closes_at?: string | null;
          opened_at?: string | null;
          closed_at?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          file_number?: string | null;
          department?: string | null;
          title?: string;
          description?: string;
          resolution_url?: string;
          civic_briefing?: Json;
          memory_problem?: string;
          memory_necessity?: string;
          memory_objectives?: string;
          memory_alternatives?: string;
          technical_conclusions?: string;
          memory_rectification?: string;
          scope_note?: string;
          integrity_code?: string | null;
          integrity_issued_at?: string | null;
          frozen_conclusions?: string | null;
          conclusions_addenda?: Json;
          close_requested_by?: string | null;
          close_requested_at?: string | null;
          close_confirmed_by?: string | null;
          status?: "draft" | "active" | "closed";
          created_at?: string;
          starts_on?: string | null;
          ends_on?: string | null;
          opens_at?: string | null;
          closes_at?: string | null;
          opened_at?: string | null;
          closed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      institution_settings: {
        Row: {
          id: number;
          official_name: string;
          coat_of_arms_url: string;
          electronic_office_url: string;
          registry_url: string;
          privacy_text: string;
          updated_at: string | null;
        };
        Insert: {
          id?: number;
          official_name?: string;
          coat_of_arms_url?: string;
          electronic_office_url?: string;
          registry_url?: string;
          privacy_text?: string;
          updated_at?: string | null;
        };
        Update: {
          id?: number;
          official_name?: string;
          coat_of_arms_url?: string;
          electronic_office_url?: string;
          registry_url?: string;
          privacy_text?: string;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      participants: {
        Row: {
          id: string;
          topic_id: string;
          session_token_hash: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          topic_id: string;
          session_token_hash: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          topic_id?: string;
          session_token_hash?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      statements: {
        Row: {
          id: string;
          topic_id: string;
          content: string;
          created_by_participant_id: string | null;
          status: "approved" | "pending_moderation" | "rejected";
          legal_axis: "problem" | "necessity" | "objectives" | "alternatives" | null;
          rejection_reason: "offensive" | "duplicate" | "out_of_competence" | null;
          analyst_note: string;
          decided_at: string | null;
          decided_by: string | null;
          context: string;
          points_for: Json;
          points_against: Json;
          pending_rejection_reason: "offensive" | "duplicate" | "out_of_competence" | null;
          pending_rejection_by: string | null;
          created_at: string;
          order_index: number;
        };
        Insert: {
          id?: string;
          topic_id: string;
          content: string;
          created_by_participant_id?: string | null;
          status?: "approved" | "pending_moderation" | "rejected";
          legal_axis?: "problem" | "necessity" | "objectives" | "alternatives" | null;
          rejection_reason?: "offensive" | "duplicate" | "out_of_competence" | null;
          analyst_note?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          context?: string;
          points_for?: Json;
          points_against?: Json;
          pending_rejection_reason?: "offensive" | "duplicate" | "out_of_competence" | null;
          pending_rejection_by?: string | null;
          created_at?: string;
          order_index?: number;
        };
        Update: {
          id?: string;
          topic_id?: string;
          content?: string;
          created_by_participant_id?: string | null;
          status?: "approved" | "pending_moderation" | "rejected";
          legal_axis?: "problem" | "necessity" | "objectives" | "alternatives" | null;
          rejection_reason?: "offensive" | "duplicate" | "out_of_competence" | null;
          analyst_note?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          context?: string;
          points_for?: Json;
          points_against?: Json;
          pending_rejection_reason?: "offensive" | "duplicate" | "out_of_competence" | null;
          pending_rejection_by?: string | null;
          created_at?: string;
          order_index?: number;
        };
        Relationships: [];
      };
      topic_documents: {
        Row: {
          id: string;
          topic_id: string;
          title: string;
          file_name: string;
          mime_type: string;
          size_bytes: number;
          created_at: string;
        };
        Insert: {
          id: string;
          topic_id: string;
          title: string;
          file_name: string;
          mime_type: string;
          size_bytes: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          topic_id?: string;
          title?: string;
          file_name?: string;
          mime_type?: string;
          size_bytes?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      participation_vales: {
        Row: {
          id: string;
          topic_id: string;
          code_hash: string;
          created_at: string;
          redeemed_at: string | null;
          participant_id: string | null;
        };
        Insert: {
          id?: string;
          topic_id: string;
          code_hash: string;
          created_at?: string;
          redeemed_at?: string | null;
          participant_id?: string | null;
        };
        Update: {
          id?: string;
          topic_id?: string;
          code_hash?: string;
          created_at?: string;
          redeemed_at?: string | null;
          participant_id?: string | null;
        };
        Relationships: [];
      };
      votes: {
        Row: {
          id: string;
          statement_id: string;
          participant_id: string;
          vote_value: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          statement_id: string;
          participant_id: string;
          vote_value: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          statement_id?: string;
          participant_id?: string;
          vote_value?: number;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      cast_deliberative_vote: {
        Args: {
          p_statement_id: string;
          p_participant_id: string;
          p_vote_value: number;
        };
        Returns: {
          id: string;
          statement_id: string;
          participant_id: string;
          vote_value: number;
          created_at: string;
        }[];
      };
    };
    Enums: {
      topic_status: "draft" | "active" | "closed";
      statement_status: "approved" | "pending_moderation" | "rejected";
    };
    CompositeTypes: Record<string, never>;
  };
};
