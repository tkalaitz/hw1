import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { createClient } from '@supabase/supabase-js'

export type Database = {
  public: {
    Tables: {
      students: {
        Row: {
          id: string
          name: string
          email: string
          student_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          student_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          student_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      artifacts: {
        Row: {
          id: string
          student_id: string
          type: 'baseline' | 'assignment' | 'reflection'
          title: string | null
          text_content: string | null
          file_url: string | null
          file_name: string | null
          ai_coding: any | null
          instructor_coding: any | null
          final_coding: any | null
          instructor_notes: string | null
          assignment_order: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          type: 'baseline' | 'assignment' | 'reflection'
          title?: string | null
          text_content?: string | null
          file_url?: string | null
          file_name?: string | null
          ai_coding?: any | null
          instructor_coding?: any | null
          final_coding?: any | null
          instructor_notes?: string | null
          assignment_order?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          type?: 'baseline' | 'assignment' | 'reflection'
          title?: string | null
          text_content?: string | null
          file_url?: string | null
          file_name?: string | null
          ai_coding?: any | null
          instructor_coding?: any | null
          final_coding?: any | null
          instructor_notes?: string | null
          assignment_order?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      portfolios: {
        Row: {
          id: string
          student_id: string
          baseline_coding: any | null
          storage_path: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          baseline_coding?: any | null
          storage_path?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          baseline_coding?: any | null
          storage_path?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      course_objectives: {
        Row: {
          id: string
          objective_text: string
          objective_order: number | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          objective_text: string
          objective_order?: number | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          objective_text?: string
          objective_order?: number | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      rubric: {
        Row: {
          id: string
          rubric_json: any
          version: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          rubric_json: any
          version?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          rubric_json?: any
          version?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      trajectories: {
        Row: {
          id: string
          student_id: string
          artifact_id: string
          dimension: string
          value: number | null
          value_text: string | null
          timestamp: string
          created_at: string
        }
        Insert: {
          id?: string
          student_id: string
          artifact_id: string
          dimension: string
          value?: number | null
          value_text?: string | null
          timestamp?: string
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          artifact_id?: string
          dimension?: string
          value?: number | null
          value_text?: string | null
          timestamp?: string
          created_at?: string
        }
      }
      assignment_types: {
        Row: {
          id: string
          name: string
          description: string | null
          assignment_order: number | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          assignment_order?: number | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          assignment_order?: number | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

// Client-side Supabase client
export const createSupabaseClient = () => {
  return createClientComponentClient<Database>()
}

// Server-side Supabase client with service role key
export const createSupabaseAdmin = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}
