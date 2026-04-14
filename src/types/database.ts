export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      rooms: {
        Row: {
          id: string
          owner_id: string
          name: string
          description: string | null
          cc_coefficient: number
          tp_coefficient: number
          rounding_rule: 'tenth' | 'hundredth' | 'integer'
          passing_threshold: number
          is_locked: boolean
          has_sr: boolean
          special_rule_25: boolean
          invite_token: string
          invite_expiry: string | null
          invite_access_level: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          name: string
          description?: string | null
          cc_coefficient?: number
          tp_coefficient?: number
          rounding_rule?: 'tenth' | 'hundredth' | 'integer'
          passing_threshold?: number
          is_locked?: boolean
          has_sr?: boolean
          special_rule_25?: boolean
          invite_token?: string
          invite_expiry?: string | null
          invite_access_level?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          owner_id?: string
          name?: string
          description?: string | null
          cc_coefficient?: number
          tp_coefficient?: number
          rounding_rule?: 'tenth' | 'hundredth' | 'integer'
          passing_threshold?: number
          is_locked?: boolean
          has_sr?: boolean
          special_rule_25?: boolean
          invite_token?: string
          invite_expiry?: string | null
          invite_access_level?: string
          created_at?: string
          updated_at?: string
        }
      }
      students: {
        Row: {
          id: string
          room_id: string
          last_name: string
          first_name: string
          student_id: string
          created_at: string
        }
        Insert: {
          id?: string
          room_id: string
          last_name: string
          first_name: string
          student_id: string
          created_at?: string
        }
        Update: {
          id?: string
          room_id?: string
          last_name?: string
          first_name?: string
          student_id?: string
          created_at?: string
        }
      }
      grades: {
        Row: {
          id: string
          student_id: string
          component_id: string
          component_type: 'cc' | 'tp' | 'sn' | 'sr'
          score: number | null
          attendance: 'present' | 'absent_justified' | 'absent_unjustified'
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          component_id: string
          component_type: 'cc' | 'tp' | 'sn' | 'sr'
          score?: number | null
          attendance?: 'present' | 'absent_justified' | 'absent_unjustified'
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          component_id?: string
          component_type?: 'cc' | 'tp' | 'sn' | 'sr'
          score?: number | null
          attendance?: 'present' | 'absent_justified' | 'absent_unjustified'
          updated_at?: string
        }
      }
      cc_components: {
        Row: {
          id: string
          room_id: string
          name: string
          weight_percentage: number
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          room_id: string
          name: string
          weight_percentage: number
          order_index: number
          created_at?: string
        }
        Update: {
          id?: string
          room_id?: string
          name?: string
          weight_percentage?: number
          order_index?: number
          created_at?: string
        }
      }
      tp_components: {
        Row: {
          id: string
          room_id: string
          name: string
          weight_percentage: number
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          room_id: string
          name: string
          weight_percentage: number
          order_index: number
          created_at?: string
        }
        Update: {
          id?: string
          room_id?: string
          name?: string
          weight_percentage?: number
          order_index?: number
          created_at?: string
        }
      }
      bonuses_maluses: {
        Row: {
          id: string
          student_id: string
          room_id: string
          value: number
          reason: string
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          student_id: string
          room_id: string
          value: number
          reason: string
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          room_id?: string
          value?: number
          reason?: string
          created_by?: string | null
          created_at?: string
        }
      }
    }
  }
}
