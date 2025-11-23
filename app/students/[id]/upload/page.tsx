'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams, useSearchParams } from 'next/navigation'
import Navigation from '@/components/Navigation'
import { createSupabaseClient } from '@/lib/supabase/client'
import { extractTextFromImage, extractTextFromPDF, isImageFile, isPDFFile } from '@/lib/utils/ocr'

export default function UploadArtifactPage() {
  const [file, setFile] = useState<File | null>(null)
  const [type, setType] = useState<'baseline' | 'assignment' | 'reflection'>('assignment')
  const [title, setTitle] = useState('')
  const [uploading, setUploading] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)

  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const studentId = params.id as string

  useEffect(() => {
    // Set type from query params if provided
    const typeParam = searchParams.get('type')
    if (typeParam === 'baseline' || typeParam === 'assignment' || typeParam === 'reflection') {
      setType(typeParam)
    }
  }, [searchParams])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      if (!title) {
        setTitle(e.target.files[0].name.replace(/\.[^/.]+$/, ''))
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      setError('Please select a file')
      return
    }

    setUploading(true)
    setProcessing(false)
    setError('')
    setUploadProgress(0)

    try {
      // Step 1: Upload file to Supabase Storage
      setUploadProgress(20)
      const supabase = createSupabaseClient()

      // Create a temporary artifact ID for file storage
      const tempArtifactId = crypto.randomUUID()
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}_${file.name}`
      const filePath = `${studentId}/${tempArtifactId}/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('student-artifacts')
        .upload(filePath, file)

      if (uploadError) {
        throw new Error(`File upload failed: ${uploadError.message}`)
      }

      const { data: urlData } = supabase.storage
        .from('student-artifacts')
        .getPublicUrl(filePath)

      const fileUrl = urlData.publicUrl

      // Step 2: Extract text from file if it's an image or PDF
      setProcessing(true)
      setUploadProgress(40)
      let textContent = ''

      if (isImageFile(file)) {
        textContent = await extractTextFromImage(file)
      } else if (isPDFFile(file)) {
        textContent = await extractTextFromPDF(file)
      } else {
        // For text files, read directly
        textContent = await file.text()
      }

      // Step 3: Get AI coding
      setUploadProgress(60)
      const rubricResponse = await fetch('/api/rubric')
      const rubricData = await rubricResponse.json()

      const codingResponse = await fetch('/api/codeArtifact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textContent,
          rubric: rubricData.rubric_json,
        }),
      })

      const aiCoding = await codingResponse.json()

      // Step 4: Create artifact record
      setUploadProgress(80)
      const artifactResponse = await fetch('/api/artifacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: studentId,
          type,
          title,
          text_content: textContent,
          file_url: fileUrl,
          file_name: fileName,
          ai_coding: aiCoding,
        }),
      })

      if (!artifactResponse.ok) {
        throw new Error('Failed to create artifact')
      }

      const artifact = await artifactResponse.json()

      setUploadProgress(100)

      // Redirect to artifact review page
      router.push(`/artifacts/${artifact.id}`)
    } catch (err: any) {
      console.error('Upload error:', err)
      setError(err.message || 'An error occurred during upload')
      setUploading(false)
      setProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Upload Artifact</h1>

          <div className="bg-white shadow rounded-lg p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              {uploading && (
                <div className="bg-blue-50 border border-blue-200 rounded p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-900">
                      {processing ? 'Processing artifact...' : 'Uploading file...'}
                    </span>
                    <span className="text-sm font-medium text-blue-900">
                      {uploadProgress}%
                    </span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-xs text-blue-700 mt-2">
                    {uploadProgress < 40 && 'Uploading file to storage...'}
                    {uploadProgress >= 40 && uploadProgress < 60 && 'Extracting text content...'}
                    {uploadProgress >= 60 && uploadProgress < 80 && 'Running AI coding analysis...'}
                    {uploadProgress >= 80 && uploadProgress < 100 && 'Finalizing artifact...'}
                    {uploadProgress === 100 && 'Complete! Redirecting...'}
                  </p>
                </div>
              )}

              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                  Artifact Type *
                </label>
                <select
                  id="type"
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  disabled={uploading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="baseline">Baseline Diagnostic</option>
                  <option value="assignment">Assignment</option>
                  <option value="reflection">Reflection</option>
                </select>
              </div>

              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  id="title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={uploading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Assignment 1 - Essay"
                />
              </div>

              <div>
                <label htmlFor="file" className="block text-sm font-medium text-gray-700 mb-1">
                  File *
                </label>
                <input
                  type="file"
                  id="file"
                  required
                  onChange={handleFileChange}
                  disabled={uploading}
                  accept=".pdf,.txt,.doc,.docx,.jpg,.jpeg,.png"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: PDF, TXT, DOC, DOCX, JPG, PNG
                </p>
              </div>

              {file && (
                <div className="bg-gray-50 p-4 rounded border border-gray-200">
                  <p className="text-sm font-medium text-gray-700">Selected file:</p>
                  <p className="text-sm text-gray-900">{file.name}</p>
                  <p className="text-xs text-gray-500">
                    Size: {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded p-4">
                <h3 className="text-sm font-medium text-blue-900 mb-2">What happens next:</h3>
                <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                  <li>File will be uploaded to secure storage</li>
                  <li>Text will be extracted (OCR for images/PDFs)</li>
                  <li>AI will perform first-pass coding using the rubric</li>
                  <li>You'll review and approve/edit the AI-generated scores</li>
                  <li>Trajectory data will be updated automatically</li>
                </ol>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  disabled={uploading}
                  className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !file}
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? 'Uploading...' : 'Upload & Process'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
