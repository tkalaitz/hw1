import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdmin } from '@/lib/supabase/client'

/**
 * GET /api/students/[id] - Get a specific student with their portfolio and artifacts
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createSupabaseAdmin()
    const { id } = params

    // Get student with portfolio
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select(`
        *,
        portfolios (*)
      `)
      .eq('id', id)
      .single()

    if (studentError) {
      throw studentError
    }

    // Get all artifacts for this student
    const { data: artifacts, error: artifactsError } = await supabase
      .from('artifacts')
      .select('*')
      .eq('student_id', id)
      .order('created_at', { ascending: true })

    if (artifactsError) {
      throw artifactsError
    }

    return NextResponse.json({
      ...student,
      artifacts
    })
  } catch (error: any) {
    console.error('Error fetching student:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch student' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/students/[id] - Update a student
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()
    const { name, email, student_id } = body

    const supabase = createSupabaseAdmin()

    const { data: student, error } = await supabase
      .from('students')
      .update({ name, email, student_id })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json(student)
  } catch (error: any) {
    console.error('Error updating student:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update student' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/students/[id] - Delete a student
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const supabase = createSupabaseAdmin()

    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', id)

    if (error) {
      throw error
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting student:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to delete student' },
      { status: 500 }
    )
  }
}
