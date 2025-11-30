import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

interface ModerationRequest {
  content: string
  type: 'post' | 'comment'
  userId?: string
}

interface ModerationResponse {
  isApproved: boolean
  score: number
  issues: string[]
  suggestedActions?: string[]
  categories?: string[]
}

export async function POST(request: NextRequest) {
  try {
    const body: ModerationRequest = await request.json()
    const { content, type, userId } = body

    if (!content || !type) {
      return NextResponse.json(
        { error: 'Content and type are required' },
        { status: 400 }
      )
    }

    // Initialize ZAI SDK
    const zai = await ZAI.create()

    // Create moderation prompt
    const moderationPrompt = `You are an AI content moderator for a community forum. Analyze the following ${type} content and determine if it meets community guidelines.

Content to analyze:
"""
${content}
"""

Please analyze for:
1. Spam or promotional content
2. Inappropriate language or harassment
3. Hate speech or discrimination
4. Off-topic content
5. Low quality or nonsensical content
6. Duplicate content

Respond with a JSON object containing:
{
  "isApproved": boolean,
  "score": number (0-1, where 1 is completely acceptable),
  "issues": ["list of specific issues found"],
  "suggestedActions": ["list of suggested improvements"],
  "categories": ["relevant categories for this content"]
}

Be thorough but fair. Allow for constructive criticism and diverse opinions.`

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an AI content moderator. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: moderationPrompt
        }
      ],
      temperature: 0.3,
      max_tokens: 500
    })

    const aiResponse = completion.choices[0]?.message?.content
    
    if (!aiResponse) {
      throw new Error('No response from AI moderation')
    }

    // Parse AI response
    let moderationResult: ModerationResponse
    
    try {
      moderationResult = JSON.parse(aiResponse)
    } catch (parseError) {
      // Fallback if JSON parsing fails
      moderationResult = {
        isApproved: true,
        score: 0.8,
        issues: [],
        suggestedActions: ['Review content manually'],
        categories: ['general']
      }
    }

    // Validate and sanitize response
    moderationResult = {
      isApproved: Boolean(moderationResult.isApproved),
      score: Math.max(0, Math.min(1, Number(moderationResult.score) || 0.8)),
      issues: Array.isArray(moderationResult.issues) ? moderationResult.issues : [],
      suggestedActions: Array.isArray(moderationResult.suggestedActions) ? moderationResult.suggestedActions : [],
      categories: Array.isArray(moderationResult.categories) ? moderationResult.categories : []
    }

    // Log moderation for audit purposes
    console.log('AI Moderation Result:', {
      type,
      contentLength: content.length,
      userId,
      result: moderationResult,
      timestamp: new Date().toISOString()
    })

    return NextResponse.json(moderationResult)

  } catch (error) {
    console.error('Error in AI moderation:', error)
    
    // Fallback response if AI moderation fails
    const fallbackResponse: ModerationResponse = {
      isApproved: true,
      score: 0.7,
      issues: ['AI moderation unavailable - manual review recommended'],
      suggestedActions: ['Review content manually'],
      categories: ['general']
    }

    return NextResponse.json(fallbackResponse, { status: 200 })
  }
}

// Additional endpoint for bulk moderation
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { contents, type } = body

    if (!Array.isArray(contents) || !type) {
      return NextResponse.json(
        { error: 'Contents array and type are required' },
        { status: 400 }
      )
    }

    const results = await Promise.all(
      contents.map(async (content: string) => {
        const response = await fetch(`${request.url}/moderate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content, type })
        })
        
        return response.json()
      })
    )

    return NextResponse.json({ results })

  } catch (error) {
    console.error('Error in bulk moderation:', error)
    return NextResponse.json(
      { error: 'Failed to moderate content' },
      { status: 500 }
    )
  }
}