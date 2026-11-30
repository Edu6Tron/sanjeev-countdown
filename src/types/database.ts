export type Database = {
  public: {
    Tables: {
      user_notes: {
        Row: {
          user_id: string;
          note: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          note?: string;
          title?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          note?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type UserNoteRow = Database["public"]["Tables"]["user_notes"]["Row"];
