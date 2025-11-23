'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts'
import { Student } from '@/lib/types'

interface TrajectoryData {
  [dimension: string]: Array<{
    timestamp: string
    value: number | null
    value_text: string | null
    artifact: {
      id: string
      type: string
      title: string | null
      created_at: string
    }
    artifact_id: string
  }>
}

export default function TrajectoryPage() {
  const [student, setStudent] = useState<Student | null>(null)
  const [trajectoryData, setTrajectoryData] = useState<TrajectoryData>({})
  const [loading, setLoading] = useState(true)
  const [selectedDimensions, setSelectedDimensions] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<'line' | 'radar'>('line')

  const router = useRouter()
  const params = useParams()
  const studentId = params.id as string

  useEffect(() => {
    loadData()
  }, [studentId])

  const loadData = async () => {
    try {
      // Load student data
      const studentResponse = await fetch(`/api/students/${studentId}`)
      if (studentResponse.ok) {
        const studentData = await studentResponse.json()
        setStudent(studentData)
      }

      // Load trajectory data
      const trajectoryResponse = await fetch(`/api/trajectory/${studentId}`)
      if (trajectoryResponse.ok) {
        const data = await trajectoryResponse.json()
        setTrajectoryData(data)

        // Select all dimensions by default
        setSelectedDimensions(Object.keys(data))
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleDimension = (dimension: string) => {
    if (selectedDimensions.includes(dimension)) {
      setSelectedDimensions(selectedDimensions.filter(d => d !== dimension))
    } else {
      setSelectedDimensions([...selectedDimensions, dimension])
    }
  }

  // Prepare data for line chart
  const prepareLineChartData = () => {
    if (Object.keys(trajectoryData).length === 0) return []

    // Get all unique timestamps
    const allTimestamps = new Set<string>()
    Object.values(trajectoryData).forEach(points => {
      points.forEach(point => allTimestamps.add(point.timestamp))
    })

    const sortedTimestamps = Array.from(allTimestamps).sort()

    // Create data points
    return sortedTimestamps.map((timestamp, index) => {
      const dataPoint: any = {
        timestamp,
        index: index + 1,
        label: `Point ${index + 1}`,
      }

      selectedDimensions.forEach(dimension => {
        const point = trajectoryData[dimension]?.find(p => p.timestamp === timestamp)
        if (point) {
          dataPoint[dimension] = point.value
        }
      })

      return dataPoint
    })
  }

  // Prepare data for radar chart (latest values)
  const prepareRadarChartData = () => {
    return selectedDimensions.map(dimension => {
      const points = trajectoryData[dimension]
      const latestPoint = points?.[points.length - 1]

      return {
        dimension: dimension,
        value: latestPoint?.value || 0,
      }
    })
  }

  const dimensionColors: { [key: string]: string } = {
    discourse: '#8884d8',
    epistemic: '#82ca9d',
    icap: '#ffc658',
    metacognition: '#ff7c7c',
    disciplinary: '#a4de6c',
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
          </div>
        </div>
      </div>
    )
  }

  const lineChartData = prepareLineChartData()
  const radarChartData = prepareRadarChartData()
  const hasData = Object.keys(trajectoryData).length > 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="mb-6">
            <Link
              href={`/students/${studentId}`}
              className="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block"
            >
              ← Back to Student Portfolio
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">
              Learning Trajectory - {student.name}
            </h1>
          </div>

          {!hasData ? (
            <div className="bg-white shadow rounded-lg p-8 text-center">
              <p className="text-gray-500 mb-4">
                No trajectory data available yet. Upload and code artifacts to generate trajectory data.
              </p>
              <Link
                href={`/students/${studentId}/upload`}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
              >
                Upload Artifact
              </Link>
            </div>
          ) : (
            <>
              {/* Controls */}
              <div className="bg-white shadow rounded-lg p-6 mb-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  {/* View Mode Toggle */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setViewMode('line')}
                      className={`px-4 py-2 rounded-md text-sm font-medium ${
                        viewMode === 'line'
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Line Chart
                    </button>
                    <button
                      onClick={() => setViewMode('radar')}
                      className={`px-4 py-2 rounded-md text-sm font-medium ${
                        viewMode === 'radar'
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Radar Chart
                    </button>
                  </div>

                  {/* Dimension Toggles */}
                  <div className="flex flex-wrap gap-2">
                    {Object.keys(trajectoryData).map(dimension => (
                      <button
                        key={dimension}
                        onClick={() => toggleDimension(dimension)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          selectedDimensions.includes(dimension)
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        }`}
                        style={{
                          backgroundColor: selectedDimensions.includes(dimension)
                            ? dimensionColors[dimension]
                            : undefined,
                        }}
                      >
                        {dimension}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Charts */}
              {selectedDimensions.length === 0 ? (
                <div className="bg-white shadow rounded-lg p-8 text-center">
                  <p className="text-gray-500">
                    Select at least one dimension to view the trajectory
                  </p>
                </div>
              ) : (
                <>
                  {viewMode === 'line' ? (
                    <div className="bg-white shadow rounded-lg p-6 mb-6">
                      <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        Trajectory Over Time
                      </h2>
                      <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={lineChartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis
                            dataKey="label"
                            label={{ value: 'Artifact Timeline', position: 'insideBottom', offset: -5 }}
                          />
                          <YAxis
                            domain={[0, 5]}
                            label={{ value: 'Score', angle: -90, position: 'insideLeft' }}
                          />
                          <Tooltip />
                          <Legend />
                          {selectedDimensions.map(dimension => (
                            <Line
                              key={dimension}
                              type="monotone"
                              dataKey={dimension}
                              stroke={dimensionColors[dimension] || '#8884d8'}
                              strokeWidth={2}
                              dot={{ r: 5 }}
                              activeDot={{ r: 8 }}
                            />
                          ))}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="bg-white shadow rounded-lg p-6 mb-6">
                      <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        Current Performance Profile
                      </h2>
                      <ResponsiveContainer width="100%" height={400}>
                        <RadarChart data={radarChartData}>
                          <PolarGrid />
                          <PolarAngleAxis dataKey="dimension" />
                          <PolarRadiusAxis domain={[0, 5]} />
                          <Radar
                            name="Latest Scores"
                            dataKey="value"
                            stroke="#8884d8"
                            fill="#8884d8"
                            fillOpacity={0.6}
                          />
                          <Tooltip />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </>
              )}

              {/* Detailed Timeline */}
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Detailed Timeline
                </h2>

                {selectedDimensions.map(dimension => (
                  <div key={dimension} className="mb-6 last:mb-0">
                    <h3
                      className="font-medium text-gray-900 mb-3 pb-2 border-b"
                      style={{ color: dimensionColors[dimension] }}
                    >
                      {dimension.charAt(0).toUpperCase() + dimension.slice(1)}
                    </h3>
                    <div className="space-y-2">
                      {trajectoryData[dimension]?.map((point, index) => (
                        <div
                          key={point.artifact_id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded"
                        >
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">
                              {point.artifact.title || `${point.artifact.type} artifact`}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(point.timestamp).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-semibold" style={{ color: dimensionColors[dimension] }}>
                              {point.value || point.value_text || 'N/A'}
                            </p>
                            {index > 0 && trajectoryData[dimension][index - 1].value && point.value && (
                              <p className={`text-xs ${
                                point.value > trajectoryData[dimension][index - 1].value!
                                  ? 'text-green-600'
                                  : point.value < trajectoryData[dimension][index - 1].value!
                                  ? 'text-red-600'
                                  : 'text-gray-500'
                              }`}>
                                {point.value > trajectoryData[dimension][index - 1].value! && '↑ '}
                                {point.value < trajectoryData[dimension][index - 1].value! && '↓ '}
                                {point.value === trajectoryData[dimension][index - 1].value! && '→ '}
                                {Math.abs(point.value - trajectoryData[dimension][index - 1].value!).toFixed(1)}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
