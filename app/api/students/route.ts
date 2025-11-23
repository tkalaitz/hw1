import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdmin } from '@/lib/supabase/client'

/**
 * GET /api/students - Get all students
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseAdmin()

    const { data: students, error } = await supabase
      .from('students')
      .select('*')
      .order('name', { ascending: true })

    if (error) {
      throw error
    }

    return NextResponse.json(students)
  } catch (error: any) {
    console.error('Error fetching students:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch students' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/students - Create a new student
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, student_id } = body

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Missing required fields: name and email' },
        { status: 400 }
      )
    }

    const supabase = createSupabaseAdmin()

    // Create student
    const { data: student, error: studentError } = await supabase
      .from('students')
      .insert({ name, email, student_id })
      .select()
      .single()

    if (studentError) {
      throw studentError
    }

    // Create portfolio for student
    const { error: portfolioError } = await supabase
      .from('portfolios')
      .insert({
        student_id: student.id,
        storage_path: `${student.id}/`
      })

    if (portfolioError) {
      throw portfolioError
    }

    return NextResponse.json(student, { status: 201 })
  } catch (error: any) {
    console.error('Error creating student:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create student' },
      { status: 500 }
    )
  }
}
