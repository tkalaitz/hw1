'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import { createSupabaseClient } from '@/lib/supabase/client'
import { Student, Artifact } from '@/lib/types'

export default function StudentPortfolioPage() {
  const [student, setStudent] = useState<Student | null>(null)
  const [artifacts, setArtifacts] = useState<Artifact[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const params = useParams()
  const studentId = params.id as string

  useEffect(() => {
    checkAuth()
    loadStudentData()
  }, [studentId])

  const checkAuth = async () => {
    const supabase = createSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/login')
    }
  }

  const loadStudentData = async () => {
    try {
      const response = await fetch(`/api/students/${studentId}`)
      if (response.ok) {
        const data = await response.json()
        setStudent(data)
        setArtifacts(data.artifacts || [])
      }
    } catch (error) {
      console.error('Error loading student:', error)
    } finally {
      setLoading(false)
    }
  }

  const getArtifactTypeLabel = (type: string) => {
    switch (type) {
      case 'baseline':
        return 'Baseline Diagnostic'
      case 'assignment':
        return 'Assignment'
      case 'reflection':
        return 'Reflection'
      default:
        return type
    }
  }

  const getArtifactTypeColor = (type: string) => {
    switch (type) {
      case 'baseline':
        return 'bg-purple-100 text-purple-800'
      case 'assignment':
        return 'bg-blue-100 text-blue-800'
      case 'reflection':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    )
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-500">Student not found</p>
            <Link href="/students" className="text-primary-600 hover:text-primary-700 mt-2">
              Back to Students
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const baselineArtifact = artifacts.find(a => a.type === 'baseline')
  const assignmentArtifacts = artifacts.filter(a => a.type === 'assignment')
  const reflectionArtifacts = artifacts.filter(a => a.type === 'reflection')

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="mb-6">
            <Link href="/students" className="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block">
              ← Back to Students
            </Link>
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{student.name}</h1>
                <p className="text-gray-600">{student.email}</p>
                {student.student_id && (
                  <p className="text-gray-600">ID: {student.student_id}</p>
                )}
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/students/${studentId}/upload`}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                >
                  Upload Artifact
                </Link>
                <Link
                  href={`/students/${studentId}/trajectory`}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  View Trajectory
                </Link>
              </div>
            </div>
          </div>

          {/* Portfolio Summary */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Total Artifacts
                </dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">
                  {artifacts.length}
                </dd>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Baseline Status
                </dt>
                <dd className="mt-1 text-lg font-semibold">
                  {baselineArtifact ? (
                    <span className="text-green-600">Completed</span>
                  ) : (
                    <span className="text-yellow-600">Not Started</span>
                  )}
                </dd>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Assignments
                </dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">
                  {assignmentArtifacts.length}
                </dd>
              </div>
            </div>
          </div>

          {/* Baseline Diagnostic */}
          <div className="bg-white shadow rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Baseline Diagnostic</h2>
            {baselineArtifact ? (
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">
                      {baselineArtifact.title || 'Baseline Diagnostic'}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Uploaded: {new Date(baselineArtifact.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Link
                    href={`/artifacts/${baselineArtifact.id}`}
                    className="text-primary-600 hover:text-primary-700 text-sm"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <p className="text-gray-500 mb-4">No baseline diagnostic uploaded yet</p>
                <Link
                  href={`/students/${studentId}/upload?type=baseline`}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                >
                  Upload Baseline
                </Link>
              </div>
            )}
          </div>

          {/* Assignments */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Assignments</h2>
            {assignmentArtifacts.length === 0 ? (
              <p className="text-gray-500 italic">No assignments uploaded yet</p>
            ) : (
              <div className="space-y-3">
                {assignmentArtifacts.map((artifact, index) => (
                  <div
                    key={artifact.id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">
                            {artifact.title || `Assignment ${index + 1}`}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getArtifactTypeColor(artifact.type)}`}>
                            {getArtifactTypeLabel(artifact.type)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          Uploaded: {new Date(artifact.created_at).toLocaleDateString()}
                        </p>
                        {artifact.final_coding && (
                          <div className="mt-2 text-sm text-green-600">
                            ✓ Coding completed
                          </div>
                        )}
                      </div>
                      <Link
                        href={`/artifacts/${artifact.id}`}
                        className="text-primary-600 hover:text-primary-700 text-sm ml-4"
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
