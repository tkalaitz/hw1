import { NextRequest, NextResponse } from 'next/server'
import { Anthropic } from '@anthropic-ai/sdk'
import OpenAI from 'openai'

export const runtime = 'edge'

interface CodeArtifactRequest {
  text: string
  rubric: any
  provider?: 'anthropic' | 'openai'
}

interface CodeArtifactResponse {
  discourse?: number
  epistemic?: number
  icap?: string
  metacognition?: number
  disciplinary?: number
  explanation: string
}

/**
 * API endpoint for AI-based artifact coding
 * POST /api/codeArtifact
 *
 * Request body:
 * {
 *   text: string - The artifact text to code
 *   rubric: object - The rubric definition
 *   provider?: 'anthropic' | 'openai' - AI provider to use (default: anthropic)
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body: CodeArtifactRequest = await request.json()
    const { text, rubric, provider = 'anthropic' } = body

    if (!text || !rubric) {
      return NextResponse.json(
        { error: 'Missing required fields: text and rubric' },
        { status: 400 }
      )
    }

    // Choose AI provider
    let codingResult: CodeArtifactResponse

    if (provider === 'openai' && process.env.OPENAI_API_KEY) {
      codingResult = await codeWithOpenAI(text, rubric)
    } else if (provider === 'anthropic' && process.env.ANTHROPIC_API_KEY) {
      codingResult = await codeWithAnthropic(text, rubric)
    } else {
      // Fallback to placeholder if no API key is configured
      codingResult = generatePlaceholderCoding(text, rubric)
    }

    return NextResponse.json(codingResult)
  } catch (error: any) {
    console.error('Error in codeArtifact:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to code artifact' },
      { status: 500 }
    )
  }
}

/**
 * Code artifact using Anthropic's Claude API
 */
async function codeWithAnthropic(
  text: string,
  rubric: any
): Promise<CodeArtifactResponse> {
  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY!,
  })

  const prompt = buildCodingPrompt(text, rubric)

  const message = await anthropic.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ]
  })

  const responseText = message.content[0].type === 'text'
    ? message.content[0].text
    : ''

  return parseCodingResponse(responseText, rubric)
}

/**
 * Code artifact using OpenAI's GPT API
 */
async function codeWithOpenAI(
  text: string,
  rubric: any
): Promise<CodeArtifactResponse> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY!,
  })

  const prompt = buildCodingPrompt(text, rubric)

  const completion = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are an expert educational assessment specialist. Analyze student work according to the provided rubric and return scores in JSON format.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.3,
  })

  const responseText = completion.choices[0]?.message?.content || ''
  return parseCodingResponse(responseText, rubric)
}

/**
 * Builds the prompt for AI coding
 */
function buildCodingPrompt(text: string, rubric: any): string {
  return `You are an expert educational assessment specialist. Analyze the following student artifact according to the provided rubric.

RUBRIC:
${JSON.stringify(rubric, null, 2)}

STUDENT ARTIFACT:
${text}

INSTRUCTIONS:
1. Carefully read the student artifact
2. For each rubric dimension, assign an appropriate score based on the criteria
3. For numeric scales (1-5), provide a number
4. For categorical scales (like ICAP), provide the category name
5. Provide a brief explanation of your coding decisions

Return your response as a JSON object with this exact structure:
{
  "discourse": <number 1-5>,
  "epistemic": <number 1-5>,
  "icap": "<Passive|Active|Constructive|Interactive>",
  "metacognition": <number 1-5>,
  "disciplinary": <number 1-5>,
  "explanation": "<brief rationale for the scores>"
}

Respond ONLY with the JSON object, no additional text.`
}

/**
 * Parses the AI response to extract coding scores
 */
function parseCodingResponse(
  responseText: string,
  rubric: any
): CodeArtifactResponse {
  try {
    // Try to extract JSON from the response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return parsed
    }
  } catch (error) {
    console.error('Failed to parse AI response:', error)
  }

  // Fallback to placeholder if parsing fails
  return generatePlaceholderCoding('', rubric)
}

/**
 * Generates placeholder coding when AI is not available
 */
function generatePlaceholderCoding(
  text: string,
  rubric: any
): CodeArtifactResponse {
  const wordCount = text.split(/\s+/).length

  // Generate somewhat realistic placeholder scores based on text length
  const baseScore = Math.min(5, Math.max(1, Math.floor(wordCount / 50) + 1))

  return {
    discourse: baseScore,
    epistemic: Math.min(5, baseScore + 1),
    icap: wordCount > 100 ? 'Constructive' : 'Active',
    metacognition: Math.max(1, baseScore - 1),
    disciplinary: baseScore,
    explanation: `[PLACEHOLDER] This is a simulated coding result. Configure ANTHROPIC_API_KEY or OPENAI_API_KEY to enable real AI coding. Text analyzed: ${wordCount} words.`
  }
}
