import { createSupabaseAdmin } from '@/lib/supabase/client'

export interface CodingResult {
  discourse?: number | string
  epistemic?: number | string
  icap?: string
  metacognition?: number | string
  disciplinary?: number | string
  [key: string]: number | string | undefined
}

/**
 * Updates trajectory data for a student based on artifact coding
 * @param studentId - The student's ID
 * @param artifactId - The artifact's ID
 * @param coding - The coding result (either AI or instructor-approved)
 * @param timestamp - The timestamp for this trajectory point
 */
export async function updateTrajectory(
  studentId: string,
  artifactId: string,
  coding: CodingResult,
  timestamp?: Date
): Promise<void> {
  const supabase = createSupabaseAdmin()
  const ts = timestamp || new Date()

  // Delete existing trajectory points for this artifact
  await supabase
    .from('trajectories')
    .delete()
    .eq('artifact_id', artifactId)

  // Insert new trajectory points for each dimension
  const trajectoryPoints = Object.entries(coding).map(([dimension, value]) => {
    // Parse numeric values
    let numericValue: number | null = null
    let textValue: string | null = null

    if (typeof value === 'number') {
      numericValue = value
    } else if (typeof value === 'string') {
      const parsed = parseFloat(value)
      if (!isNaN(parsed)) {
        numericValue = parsed
      } else {
        textValue = value
      }
    }

    return {
      student_id: studentId,
      artifact_id: artifactId,
      dimension,
      value: numericValue,
      value_text: textValue,
      timestamp: ts.toISOString()
    }
  })

  const { error } = await supabase
    .from('trajectories')
    .insert(trajectoryPoints)

  if (error) {
    throw new Error(`Failed to update trajectory: ${error.message}`)
  }
}

/**
 * Gets trajectory data for a student
 * @param studentId - The student's ID
 * @returns Trajectory data organized by dimension
 */
export async function getStudentTrajectory(studentId: string) {
  const supabase = createSupabaseAdmin()

  // Get all trajectory points with artifact info
  const { data: trajectories, error } = await supabase
    .from('trajectories')
    .select(`
      *,
      artifacts (
        id,
        type,
        title,
        assignment_order,
        created_at
      )
    `)
    .eq('student_id', studentId)
    .order('timestamp', { ascending: true })

  if (error) {
    throw new Error(`Failed to get trajectory: ${error.message}`)
  }

  // Organize by dimension
  const trajectoryByDimension: Record<string, any[]> = {}

  trajectories.forEach((point: any) => {
    if (!trajectoryByDimension[point.dimension]) {
      trajectoryByDimension[point.dimension] = []
    }

    trajectoryByDimension[point.dimension].push({
      timestamp: point.timestamp,
      value: point.value,
      value_text: point.value_text,
      artifact: point.artifacts,
      artifact_id: point.artifact_id
    })
  })

  return trajectoryByDimension
}

/**
 * Gets trajectory data for all students
 * @returns Trajectory data for all students
 */
export async function getAllTrajectories() {
  const supabase = createSupabaseAdmin()

  const { data: students, error: studentsError } = await supabase
    .from('students')
    .select('id, name, email')

  if (studentsError) {
    throw new Error(`Failed to get students: ${studentsError.message}`)
  }

  const trajectories = await Promise.all(
    students.map(async (student) => {
      const trajectory = await getStudentTrajectory(student.id)
      return {
        student,
        trajectory
      }
    })
  )

  return trajectories
}
