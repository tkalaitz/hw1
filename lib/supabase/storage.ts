import { createSupabaseAdmin } from './client'

const BUCKET_NAME = 'student-artifacts'

/**
 * Uploads a file to Supabase storage
 * @param file - The file to upload
 * @param studentId - The student's ID
 * @param artifactId - The artifact's ID
 * @returns The public URL of the uploaded file
 */
export async function uploadArtifactFile(
  file: File,
  studentId: string,
  artifactId: string
): Promise<{ url: string; path: string }> {
  const supabase = createSupabaseAdmin()

  // Create a unique file path
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}_${file.name}`
  const filePath = `${studentId}/${artifactId}/${fileName}`

  // Upload the file
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    })

  if (error) {
    throw new Error(`Failed to upload file: ${error.message}`)
  }

  // Get the public URL
  const { data: urlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath)

  return {
    url: urlData.publicUrl,
    path: filePath
  }
}

/**
 * Deletes a file from Supabase storage
 * @param filePath - The path of the file to delete
 */
export async function deleteArtifactFile(filePath: string): Promise<void> {
  const supabase = createSupabaseAdmin()

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filePath])

  if (error) {
    throw new Error(`Failed to delete file: ${error.message}`)
  }
}

/**
 * Gets a signed URL for a private file
 * @param filePath - The path of the file
 * @param expiresIn - Expiration time in seconds (default: 1 hour)
 * @returns The signed URL
 */
export async function getSignedUrl(
  filePath: string,
  expiresIn: number = 3600
): Promise<string> {
  const supabase = createSupabaseAdmin()

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(filePath, expiresIn)

  if (error) {
    throw new Error(`Failed to create signed URL: ${error.message}`)
  }

  return data.signedUrl
}

/**
 * Lists all files for a student
 * @param studentId - The student's ID
 * @returns Array of file metadata
 */
export async function listStudentFiles(studentId: string) {
  const supabase = createSupabaseAdmin()

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .list(studentId)

  if (error) {
    throw new Error(`Failed to list files: ${error.message}`)
  }

  return data
}
