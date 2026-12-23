export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; full_name: string | null; phone: string | null; created_at: string; updated_at: string };
        Insert: { id: string; full_name?: string | null; phone?: string | null };
        Update: { full_name?: string | null; phone?: string | null; updated_at?: string };
        Relationships: [];
      };
      businesses: {
        Row: { id: string; owner_id: string; name: string; slug: string; description: string | null; logo_url: string | null; phone: string | null; whatsapp: string | null; address: string | null; maps_url: string | null; theme_color: string; template: string; is_active: boolean; created_at: string; updated_at: string };
        Insert: { owner_id: string; name: string; slug: string; description?: string | null; logo_url?: string | null; phone?: string | null; whatsapp?: string | null; address?: string | null; maps_url?: string | null; theme_color?: string; template?: string; is_active?: boolean };
        Update: { name?: string; slug?: string; description?: string | null; logo_url?: string | null; phone?: string | null; whatsapp?: string | null; address?: string | null; maps_url?: string | null; theme_color?: string; template?: string; is_active?: boolean; updated_at?: string };
        Relationships: [];
      };
      business_links: {
        Row: { id: string; business_id: string; title: string; platform: string | null; url: string; sort_order: number; is_active: boolean; created_at: string };
        Insert: { business_id: string; title: string; platform?: string | null; url: string; sort_order?: number; is_active?: boolean };
        Update: { title?: string; platform?: string | null; url?: string; sort_order?: number; is_active?: boolean };
        Relationships: [];
      };
      business_products: {
        Row: { id: string; business_id: string; name: string; description: string | null; price: number | null; image_url: string | null; sort_order: number; is_active: boolean; created_at: string };
        Insert: { business_id: string; name: string; description?: string | null; price?: number | null; image_url?: string | null; sort_order?: number; is_active?: boolean };
        Update: { name?: string; description?: string | null; price?: number | null; image_url?: string | null; sort_order?: number; is_active?: boolean };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
