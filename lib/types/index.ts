export interface Student {
  id: string
  name: string
  email: string
  student_id: string | null
  created_at: string
  updated_at: string
}

export interface Portfolio {
  id: string
  student_id: string
  baseline_coding: CodingResult | null
  storage_path: string | null
  created_at: string
  updated_at: string
}

export interface Artifact {
  id: string
  student_id: string
  type: 'baseline' | 'assignment' | 'reflection'
  title: string | null
  text_content: string | null
  file_url: string | null
  file_name: string | null
  ai_coding: CodingResult | null
  instructor_coding: CodingResult | null
  final_coding: CodingResult | null
  instructor_notes: string | null
  assignment_order: number | null
  created_at: string
  updated_at: string
}

export interface CodingResult {
  discourse?: number | string
  epistemic?: number | string
  icap?: string
  metacognition?: number | string
  disciplinary?: number | string
  explanation?: string
  [key: string]: number | string | undefined
}

export interface RubricDimension {
  name: string
  description: string
  scale: string
  levels: Record<string, string>
}

export interface Rubric {
  [key: string]: RubricDimension
}

export interface RubricData {
  id: string
  rubric_json: Rubric
  version: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CourseObjective {
  id: string
  objective_text: string
  objective_order: number | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface TrajectoryPoint {
  id: string
  student_id: string
  artifact_id: string
  dimension: string
  value: number | null
  value_text: string | null
  timestamp: string
  created_at: string
}

export interface AssignmentType {
  id: string
  name: string
  description: string | null
  assignment_order: number | null
  is_active: boolean
  created_at: string
  updated_at: string
}
