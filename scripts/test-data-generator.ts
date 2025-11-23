/**
 * Test Data Generator
 *
 * This script generates sample trajectory data for testing the visualization.
 * Run with: npx ts-node scripts/test-data-generator.ts
 *
 * Prerequisites:
 * 1. Set up environment variables in .env.local
 * 2. Run schema.sql and seed.sql
 * 3. Have at least one student in the database
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function generateTestData() {
  console.log('Generating test trajectory data...')

  // Get first student
  const { data: students, error: studentsError } = await supabase
    .from('students')
    .select('*')
    .limit(1)

  if (studentsError || !students || students.length === 0) {
    console.error('No students found. Please run seed.sql first.')
    return
  }

  const student = students[0]
  console.log(`Creating test data for student: ${student.name}`)

  // Create sample artifacts with progression
  const artifacts = [
    {
      type: 'baseline',
      title: 'Baseline Diagnostic Essay',
      coding: {
        discourse: 2,
        epistemic: 2,
        icap: 'Active',
        metacognition: 1,
        disciplinary: 2,
      },
    },
    {
      type: 'assignment',
      title: 'Assignment 1 - Critical Analysis',
      coding: {
        discourse: 3,
        epistemic: 3,
        icap: 'Constructive',
        metacognition: 2,
        disciplinary: 3,
      },
    },
    {
      type: 'assignment',
      title: 'Assignment 2 - Research Paper',
      coding: {
        discourse: 3,
        epistemic: 4,
        icap: 'Constructive',
        metacognition: 3,
        disciplinary: 3,
      },
    },
    {
      type: 'assignment',
      title: 'Assignment 3 - Collaborative Project',
      coding: {
        discourse: 4,
        epistemic: 4,
        icap: 'Interactive',
        metacognition: 3,
        disciplinary: 4,
      },
    },
    {
      type: 'reflection',
      title: 'Midterm Reflection',
      coding: {
        discourse: 4,
        epistemic: 4,
        icap: 'Constructive',
        metacognition: 4,
        disciplinary: 4,
      },
    },
    {
      type: 'assignment',
      title: 'Assignment 4 - Final Project',
      coding: {
        discourse: 4,
        epistemic: 5,
        icap: 'Interactive',
        metacognition: 4,
        disciplinary: 5,
      },
    },
  ]

  for (let i = 0; i < artifacts.length; i++) {
    const artifact = artifacts[i]
    const daysOffset = i * 14 // 2 weeks apart
    const timestamp = new Date()
    timestamp.setDate(timestamp.getDate() - (artifacts.length - i - 1) * 14)

    // Create artifact
    const { data: newArtifact, error: artifactError } = await supabase
      .from('artifacts')
      .insert({
        student_id: student.id,
        type: artifact.type,
        title: artifact.title,
        text_content: `Sample text content for ${artifact.title}`,
        ai_coding: artifact.coding,
        instructor_coding: artifact.coding,
        final_coding: artifact.coding,
        assignment_order: i + 1,
      })
      .select()
      .single()

    if (artifactError) {
      console.error(`Error creating artifact ${i + 1}:`, artifactError)
      continue
    }

    console.log(`Created artifact: ${artifact.title}`)

    // Create trajectory points for each dimension
    for (const [dimension, value] of Object.entries(artifact.coding)) {
      let numericValue: number | null = null
      let textValue: string | null = null

      if (typeof value === 'number') {
        numericValue = value
      } else {
        textValue = value
      }

      const { error: trajectoryError } = await supabase
        .from('trajectories')
        .insert({
          student_id: student.id,
          artifact_id: newArtifact.id,
          dimension,
          value: numericValue,
          value_text: textValue,
          timestamp: timestamp.toISOString(),
        })

      if (trajectoryError) {
        console.error(`Error creating trajectory point for ${dimension}:`, trajectoryError)
      }
    }
  }

  console.log('\n✅ Test data generation complete!')
  console.log(`Visit http://localhost:3000/students/${student.id}/trajectory to view the trajectories`)
}

generateTestData()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Error:', error)
    process.exit(1)
  })
