'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import { createSupabaseClient } from '@/lib/supabase/client'

interface Stats {
  totalStudents: number
  totalArtifacts: number
  baselineCompleted: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalStudents: 0,
    totalArtifacts: 0,
    baselineCompleted: 0,
  })
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    checkAuth()
    loadStats()
  }, [])

  const checkAuth = async () => {
    const supabase = createSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/login')
    }
  }

  const loadStats = async () => {
    try {
      const supabase = createSupabaseClient()

      // Get total students
      const { count: studentCount } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })

      // Get total artifacts
      const { count: artifactCount } = await supabase
        .from('artifacts')
        .select('*', { count: 'exact', head: true })

      // Get baseline diagnostics count
      const { count: baselineCount } = await supabase
        .from('artifacts')
        .select('*', { count: 'exact', head: true })
        .eq('type', 'baseline')

      setStats({
        totalStudents: studentCount || 0,
        totalArtifacts: artifactCount || 0,
        baselineCompleted: baselineCount || 0,
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <p className="text-gray-500">Loading...</p>
            </div>
          ) : (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Students
                    </dt>
                    <dd className="mt-1 text-3xl font-semibold text-gray-900">
                      {stats.totalStudents}
                    </dd>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Artifacts
                    </dt>
                    <dd className="mt-1 text-3xl font-semibold text-gray-900">
                      {stats.totalArtifacts}
                    </dd>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Baselines Completed
                    </dt>
                    <dd className="mt-1 text-3xl font-semibold text-gray-900">
                      {stats.baselineCompleted}
                    </dd>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white shadow rounded-lg p-6 mb-8">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Link
                    href="/students/new"
                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                  >
                    Add Student
                  </Link>
                  <Link
                    href="/course-setup"
                    className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Course Setup
                  </Link>
                  <Link
                    href="/students"
                    className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    View All Students
                  </Link>
                  <Link
                    href="/upload"
                    className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Upload Artifact
                  </Link>
                </div>
              </div>

              {/* Getting Started */}
              {stats.totalStudents === 0 && (
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-6">
                  <h2 className="text-lg font-medium text-primary-900 mb-2">
                    Getting Started
                  </h2>
                  <p className="text-primary-700 mb-4">
                    Welcome to the Learning Trajectory Engine! Here's how to get started:
                  </p>
                  <ol className="list-decimal list-inside space-y-2 text-primary-700">
                    <li>Set up your course objectives and rubric in Course Setup</li>
                    <li>Add your students</li>
                    <li>Upload baseline diagnostics for each student</li>
                    <li>Upload student assignments and review AI-generated codes</li>
                    <li>View learning trajectories over time</li>
                  </ol>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
