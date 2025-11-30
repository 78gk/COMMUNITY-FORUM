import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const postId = searchParams.get('postId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      )
    }

    const skip = (page - 1) * limit

    // Fetch top-level comments (no parent)
    const comments = await db.comment.findMany({
      where: {
        postId,
        parentId: null,
        isApproved: true
      },
      orderBy: { createdAt: 'asc' },
      skip,
      take: limit,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
            reputation: true
          }
        },
        replies: {
          where: { isApproved: true },
          orderBy: { createdAt: 'asc' },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true,
                reputation: true
              }
            },
            _count: {
              select: {
                votes: true
              }
            }
          }
        },
        _count: {
          select: {
            votes: true,
            replies: true
          }
        }
      }
    })

    const total = await db.comment.count({
      where: {
        postId,
        parentId: null,
        isApproved: true
      }
    })

    return NextResponse.json({
      comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching comments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { content, postId, authorId, parentId } = body

    if (!content || !postId || !authorId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Verify post exists and is not locked
    const post = await db.post.findUnique({
      where: { id: postId },
      select: { isLocked: true }
    })

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    if (post.isLocked) {
      return NextResponse.json(
        { error: 'Post is locked for commenting' },
        { status: 403 }
      )
    }

    // If parentId is provided, verify it exists and belongs to the same post
    if (parentId) {
      const parentComment = await db.comment.findUnique({
        where: { id: parentId },
        select: { postId: true }
      })

      if (!parentComment || parentComment.postId !== postId) {
        return NextResponse.json(
          { error: 'Invalid parent comment' },
          { status: 400 }
        )
      }
    }

    const comment = await db.comment.create({
      data: {
        content,
        postId,
        authorId,
        parentId: parentId || null
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
            reputation: true
          }
        },
        _count: {
          select: {
            votes: true,
            replies: true
          }
        }
      }
    })

    return NextResponse.json(comment, { status: 201 })
  } catch (error) {
    console.error('Error creating comment:', error)
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    )
  }
}