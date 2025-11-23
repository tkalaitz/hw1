import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdmin } from '@/lib/supabase/client'
import { updateTrajectory } from '@/lib/utils/trajectory'

/**
 * POST /api/artifacts - Create a new artifact
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      student_id,
      type,
      title,
      text_content,
      file_url,
      file_name,
      ai_coding,
      instructor_coding,
      final_coding,
      instructor_notes,
      assignment_order
    } = body

    if (!student_id || !type) {
      return NextResponse.json(
        { error: 'Missing required fields: student_id and type' },
        { status: 400 }
      )
    }

    const supabase = createSupabaseAdmin()

    // Create artifact
    const { data: artifact, error: artifactError } = await supabase
      .from('artifacts')
      .insert({
        student_id,
        type,
        title,
        text_content,
        file_url,
        file_name,
        ai_coding,
        instructor_coding,
        final_coding,
        instructor_notes,
        assignment_order
      })
      .select()
      .single()

    if (artifactError) {
      throw artifactError
    }

    // Update trajectory if final_coding is provided
    if (final_coding) {
      await updateTrajectory(
        student_id,
        artifact.id,
        final_coding,
        new Date(artifact.created_at)
      )
    }

    return NextResponse.json(artifact, { status: 201 })
  } catch (error: any) {
    console.error('Error creating artifact:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create artifact' },
      { status: 500 }
    )
  }
}
