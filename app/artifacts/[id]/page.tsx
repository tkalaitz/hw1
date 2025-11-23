'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import { Artifact, RubricData, CodingResult } from '@/lib/types'

export default function ArtifactReviewPage() {
  const [artifact, setArtifact] = useState<Artifact | null>(null)
  const [rubric, setRubric] = useState<RubricData | null>(null)
  const [editedCoding, setEditedCoding] = useState<CodingResult>({})
  const [instructorNotes, setInstructorNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const router = useRouter()
  const params = useParams()
  const artifactId = params.id as string

  useEffect(() => {
    loadData()
  }, [artifactId])

  const loadData = async () => {
    try {
      // Load artifact
      const artifactResponse = await fetch(`/api/artifacts/${artifactId}`)
      if (artifactResponse.ok) {
        const artifactData = await artifactResponse.json()
        setArtifact(artifactData)
        setEditedCoding(artifactData.instructor_coding || artifactData.ai_coding || {})
        setInstructorNotes(artifactData.instructor_notes || '')
      }

      // Load rubric
      const rubricResponse = await fetch('/api/rubric')
      if (rubricResponse.ok) {
        const rubricData = await rubricResponse.json()
        setRubric(rubricData)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCodingChange = (dimension: string, value: string | number) => {
    setEditedCoding({
      ...editedCoding,
      [dimension]: value,
    })
  }

  const handleApprove = async () => {
    if (!artifact) return

    setSaving(true)
    try {
      const response = await fetch(`/api/artifacts/${artifactId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instructor_coding: editedCoding,
          final_coding: editedCoding,
          instructor_notes: instructorNotes,
        }),
      })

      if (response.ok) {
        alert('Coding approved and saved!')
        router.push(`/students/${artifact.student_id}`)
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      console.error('Error saving:', error)
      alert('Failed to save coding')
    } finally {
      setSaving(false)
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

  if (!artifact || !rubric) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-500">Artifact not found</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="mb-6">
            <Link
              href={`/students/${artifact.student_id}`}
              className="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block"
            >
              ← Back to Student Portfolio
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">
              {artifact.title || 'Untitled Artifact'}
            </h1>
            <div className="mt-2 flex gap-4 text-sm text-gray-600">
              <span>Type: {artifact.type}</span>
              <span>Uploaded: {new Date(artifact.created_at).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column: Artifact Content */}
            <div className="space-y-6">
              {/* File Preview */}
              {artifact.file_url && (
                <div className="bg-white shadow rounded-lg p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">File</h2>
                  <a
                    href={artifact.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-primary-600 hover:text-primary-700"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {artifact.file_name || 'View File'}
                  </a>
                </div>
              )}

              {/* Text Content */}
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Extracted Text</h2>
                <div className="bg-gray-50 p-4 rounded border border-gray-200 max-h-96 overflow-y-auto">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                    {artifact.text_content || 'No text content extracted'}
                  </pre>
                </div>
              </div>

              {/* AI Explanation */}
              {artifact.ai_coding?.explanation && (
                <div className="bg-white shadow rounded-lg p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    AI Analysis Rationale
                  </h2>
                  <p className="text-gray-700 text-sm">{artifact.ai_coding.explanation}</p>
                </div>
              )}
            </div>

            {/* Right Column: Coding Interface */}
            <div className="space-y-6">
              {/* Coding Comparison */}
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Rubric Coding
                </h2>

                <div className="space-y-6">
                  {Object.entries(rubric.rubric_json).map(([key, dimension]: [string, any]) => {
                    const aiValue = artifact.ai_coding?.[key]
                    const editedValue = editedCoding[key]

                    return (
                      <div key={key} className="border border-gray-200 rounded-lg p-4">
                        <h3 className="font-medium text-gray-900 mb-2">
                          {dimension.name}
                        </h3>
                        <p className="text-xs text-gray-600 mb-3">
                          {dimension.description}
                        </p>

                        <div className="grid grid-cols-2 gap-4 mb-3">
                          <div>
                            <p className="text-xs font-medium text-gray-500 mb-1">AI Score:</p>
                            <p className="text-lg font-semibold text-gray-700">
                              {aiValue || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500 mb-1">Your Score:</p>
                            {dimension.scale === 'categorical' ? (
                              <select
                                value={editedValue || ''}
                                onChange={(e) => handleCodingChange(key, e.target.value)}
                                className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                              >
                                <option value="">Select...</option>
                                {Object.keys(dimension.levels).map(level => (
                                  <option key={level} value={level}>
                                    {level}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="number"
                                min="1"
                                max="5"
                                value={editedValue || ''}
                                onChange={(e) => handleCodingChange(key, parseInt(e.target.value))}
                                className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                              />
                            )}
                          </div>
                        </div>

                        {/* Show level descriptions */}
                        {dimension.levels && (
                          <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                            {Object.entries(dimension.levels).map(([level, desc]: [string, any]) => (
                              <div key={level} className="mb-1">
                                <strong>{level}:</strong> {desc}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Instructor Notes */}
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Instructor Notes
                </h2>
                <textarea
                  value={instructorNotes}
                  onChange={(e) => setInstructorNotes(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 text-sm"
                  placeholder="Add any notes about this artifact..."
                />
              </div>

              {/* Actions */}
              <div className="bg-white shadow rounded-lg p-6">
                <div className="flex gap-3">
                  <button
                    onClick={handleApprove}
                    disabled={saving}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    {saving ? 'Saving...' : 'Approve & Save Coding'}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-3 text-center">
                  This will save your coding and update the student's learning trajectory
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
