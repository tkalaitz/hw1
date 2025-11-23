# Supabase Storage Setup

After creating your Supabase project and running the schema.sql, you need to set up the storage bucket for student artifacts.

## Steps to Create Storage Bucket

1. **Go to Supabase Dashboard**
   - Navigate to your project at https://app.supabase.com
   - Click on "Storage" in the left sidebar

2. **Create a New Bucket**
   - Click "New bucket"
   - Name: `student-artifacts`
   - Public bucket: **Yes** (so files can be accessed via public URLs)
   - File size limit: Set as needed (default is fine)
   - Click "Create bucket"

3. **Set Up Storage Policies**

   The bucket policies should allow authenticated users to upload, read, and delete files.

   Go to the "Policies" tab for the `student-artifacts` bucket and add these policies:

   **Policy 1: Allow authenticated users to upload**
   ```sql
   CREATE POLICY "Allow authenticated uploads"
   ON storage.objects FOR INSERT
   TO authenticated
   WITH CHECK (bucket_id = 'student-artifacts');
   ```

   **Policy 2: Allow public read access**
   ```sql
   CREATE POLICY "Allow public read"
   ON storage.objects FOR SELECT
   TO public
   USING (bucket_id = 'student-artifacts');
   ```

   **Policy 3: Allow authenticated users to delete their uploads**
   ```sql
   CREATE POLICY "Allow authenticated delete"
   ON storage.objects FOR DELETE
   TO authenticated
   USING (bucket_id = 'student-artifacts');
   ```

4. **Verify Setup**
   - Try uploading a test file through the web interface
   - Check that the file appears in the bucket
   - Test accessing the file via its public URL

## Folder Structure

The application organizes files as:
```
student-artifacts/
├── {student-id}/
│   ├── {artifact-id}/
│   │   └── {timestamp}_{filename}
│   └── {artifact-id}/
│       └── {timestamp}_{filename}
└── {student-id}/
    └── ...
```

This ensures each student's artifacts are organized and isolated.
