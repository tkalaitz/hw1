import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdmin } from '@/lib/supabase/client'

/**
 * GET /api/course-objectives - Get all active course objectives
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseAdmin()

    const { data: objectives, error } = await supabase
      .from('course_objectives')
      .select('*')
      .eq('is_active', true)
      .order('objective_order', { ascending: true })

    if (error) {
      throw error
    }

    return NextResponse.json(objectives)
  } catch (error: any) {
    console.error('Error fetching objectives:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch objectives' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/course-objectives - Create a new course objective
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { objective_text, objective_order } = body

    if (!objective_text) {
      return NextResponse.json(
        { error: 'Missing required field: objective_text' },
        { status: 400 }
      )
    }

    const supabase = createSupabaseAdmin()

    const { data: objective, error } = await supabase
      .from('course_objectives')
      .insert({ objective_text, objective_order })
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json(objective, { status: 201 })
  } catch (error: any) {
    console.error('Error creating objective:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create objective' },
      { status: 500 }
    )
  }
}
