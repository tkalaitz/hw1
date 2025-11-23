'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navigation from '@/components/Navigation'
import { createSupabaseClient } from '@/lib/supabase/client'
import { CourseObjective, RubricData } from '@/lib/types'

export default function CourseSetupPage() {
  const [objectives, setObjectives] = useState<CourseObjective[]>([])
  const [rubric, setRubric] = useState<RubricData | null>(null)
  const [newObjective, setNewObjective] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  useEffect(() => {
    checkAuth()
    loadData()
  }, [])

  const checkAuth = async () => {
    const supabase = createSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/login')
    }
  }

  const loadData = async () => {
    try {
      const supabase = createSupabaseClient()

      // Load objectives
      const { data: objectivesData } = await supabase
        .from('course_objectives')
        .select('*')
        .eq('is_active', true)
        .order('objective_order', { ascending: true })

      if (objectivesData) {
        setObjectives(objectivesData)
      }

      // Load rubric
      const { data: rubricData } = await supabase
        .from('rubric')
        .select('*')
        .eq('is_active', true)
        .order('version', { ascending: false })
        .limit(1)
        .single()

      if (rubricData) {
        setRubric(rubricData)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const addObjective = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newObjective.trim()) return

    setSaving(true)
    try {
      const response = await fetch('/api/course-objectives', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          objective_text: newObjective,
          objective_order: objectives.length + 1,
        }),
      })

      if (response.ok) {
        const newObj = await response.json()
        setObjectives([...objectives, newObj])
        setNewObjective('')
      }
    } catch (error) {
      console.error('Error adding objective:', error)
    } finally {
      setSaving(false)
    }
  }

  const deleteObjective = async (id: string) => {
    if (!confirm('Are you sure you want to delete this objective?')) return

    try {
      const supabase = createSupabaseClient()
      await supabase
        .from('course_objectives')
        .update({ is_active: false })
        .eq('id', id)

      setObjectives(objectives.filter(obj => obj.id !== id))
    } catch (error) {
      console.error('Error deleting objective:', error)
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Course Setup</h1>

          {/* Course Learning Objectives */}
          <div className="bg-white shadow rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Course Learning Objectives (CLOs)
            </h2>

            <form onSubmit={addObjective} className="mb-6">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newObjective}
                  onChange={(e) => setNewObjective(e.target.value)}
                  placeholder="Enter a new course learning objective..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
                <button
                  type="submit"
                  disabled={saving || !newObjective.trim()}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add
                </button>
              </div>
            </form>

            <div className="space-y-2">
              {objectives.length === 0 ? (
                <p className="text-gray-500 italic">No objectives added yet</p>
              ) : (
                objectives.map((obj, index) => (
                  <div
                    key={obj.id}
                    className="flex items-start justify-between p-3 bg-gray-50 rounded border border-gray-200"
                  >
                    <div className="flex-1">
                      <span className="font-medium text-gray-700">CLO {index + 1}:</span>{' '}
                      <span className="text-gray-900">{obj.objective_text}</span>
                    </div>
                    <button
                      onClick={() => deleteObjective(obj.id)}
                      className="ml-4 text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Rubric Configuration */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Rubric Configuration
            </h2>

            {rubric ? (
              <div className="space-y-4">
                <div className="text-sm text-gray-600 mb-4">
                  Version: {rubric.version} | Last updated: {new Date(rubric.updated_at).toLocaleDateString()}
                </div>

                {Object.entries(rubric.rubric_json).map(([key, dimension]: [string, any]) => (
                  <div key={key} className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {dimension.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">
                      {dimension.description}
                    </p>
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Scale:</span>{' '}
                      <span className="text-gray-900">{dimension.scale}</span>
                    </div>

                    {dimension.levels && (
                      <div className="mt-3">
                        <span className="font-medium text-gray-700 text-sm">Levels:</span>
                        <ul className="mt-2 space-y-1 ml-4">
                          {Object.entries(dimension.levels).map(([level, desc]: [string, any]) => (
                            <li key={level} className="text-sm text-gray-600">
                              <span className="font-medium">{level}:</span> {desc}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}

                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> The rubric was initialized with default dimensions.
                    To modify the rubric, you can update it via the Supabase dashboard or create
                    an admin interface for rubric editing.
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 italic">No active rubric found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
