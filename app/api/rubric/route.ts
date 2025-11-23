import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdmin } from '@/lib/supabase/client'

/**
 * GET /api/rubric - Get the active rubric
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseAdmin()

    const { data: rubric, error } = await supabase
      .from('rubric')
      .select('*')
      .eq('is_active', true)
      .order('version', { ascending: false })
      .limit(1)
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json(rubric)
  } catch (error: any) {
    console.error('Error fetching rubric:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch rubric' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/rubric - Create or update rubric
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { rubric_json } = body

    if (!rubric_json) {
      return NextResponse.json(
        { error: 'Missing required field: rubric_json' },
        { status: 400 }
      )
    }

    const supabase = createSupabaseAdmin()

    // Deactivate current rubric
    await supabase
      .from('rubric')
      .update({ is_active: false })
      .eq('is_active', true)

    // Get next version number
    const { data: latestRubric } = await supabase
      .from('rubric')
      .select('version')
      .order('version', { ascending: false })
      .limit(1)
      .single()

    const nextVersion = (latestRubric?.version || 0) + 1

    // Create new rubric
    const { data: newRubric, error } = await supabase
      .from('rubric')
      .insert({
        rubric_json,
        version: nextVersion,
        is_active: true
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json(newRubric, { status: 201 })
  } catch (error: any) {
    console.error('Error creating rubric:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create rubric' },
      { status: 500 }
    )
  }
}
