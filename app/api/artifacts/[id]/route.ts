import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdmin } from '@/lib/supabase/client'
import { updateTrajectory } from '@/lib/utils/trajectory'

/**
 * GET /api/artifacts/[id] - Get a specific artifact
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createSupabaseAdmin()
    const { id } = params

    const { data: artifact, error } = await supabase
      .from('artifacts')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json(artifact)
  } catch (error: any) {
    console.error('Error fetching artifact:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch artifact' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/artifacts/[id] - Update an artifact
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()

    const supabase = createSupabaseAdmin()

    // Update artifact
    const { data: artifact, error } = await supabase
      .from('artifacts')
      .update(body)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw error
    }

    // Update trajectory if final_coding was updated
    if (body.final_coding) {
      await updateTrajectory(
        artifact.student_id,
        artifact.id,
        body.final_coding,
        new Date(artifact.created_at)
      )
    }

    return NextResponse.json(artifact)
  } catch (error: any) {
    console.error('Error updating artifact:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update artifact' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/artifacts/[id] - Delete an artifact
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const supabase = createSupabaseAdmin()

    const { error } = await supabase
      .from('artifacts')
      .delete()
      .eq('id', id)

    if (error) {
      throw error
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting artifact:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to delete artifact' },
      { status: 500 }
    )
  }
}
