import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, userId, postId, commentId } = body

    if (!type || !userId || (!postId && !commentId)) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (postId && commentId) {
      return NextResponse.json(
        { error: 'Cannot vote on both post and comment' },
        { status: 400 }
      )
    }

    if (!['UP', 'DOWN'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid vote type' },
        { status: 400 }
      )
    }

    // Check if user has already voted
    const existingVote = await db.vote.findFirst({
      where: {
        userId,
        ...(postId ? { postId } : { commentId })
      }
    })

    if (existingVote) {
      if (existingVote.type === type) {
        // Remove vote if same type
        await db.vote.delete({
          where: { id: existingVote.id }
        })
        
        return NextResponse.json({ 
          message: 'Vote removed',
          action: 'removed'
        })
      } else {
        // Update vote type
        await db.vote.update({
          where: { id: existingVote.id },
          data: { type }
        })
        
        return NextResponse.json({ 
          message: 'Vote updated',
          action: 'updated',
          newType: type
        })
      }
    } else {
      // Create new vote
      await db.vote.create({
        data: {
          type,
          userId,
          postId: postId || null,
          commentId: commentId || null
        }
      })
      
      return NextResponse.json({ 
        message: 'Vote created',
        action: 'created',
        type
      })
    }
  } catch (error) {
    console.error('Error handling vote:', error)
    return NextResponse.json(
      { error: 'Failed to handle vote' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const postId = searchParams.get('postId')
    const commentId = searchParams.get('commentId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    const where: any = { userId }
    
    if (postId) where.postId = postId
    if (commentId) where.commentId = commentId

    const votes = await db.vote.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    return NextResponse.json(votes)
  } catch (error) {
    console.error('Error fetching votes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch votes' },
      { status: 500 }
    )
  }
}