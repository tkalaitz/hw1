import { NextRequest, NextResponse } from 'next/server'
import { getStudentTrajectory } from '@/lib/utils/trajectory'

/**
 * GET /api/trajectory/[studentId] - Get trajectory data for a student
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { studentId: string } }
) {
  try {
    const { studentId } = params

    const trajectory = await getStudentTrajectory(studentId)

    return NextResponse.json(trajectory)
  } catch (error: any) {
    console.error('Error fetching trajectory:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch trajectory' },
      { status: 500 }
    )
  }
}
