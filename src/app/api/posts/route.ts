import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const category = searchParams.get('category')
    const sort = searchParams.get('sort') || 'recent'
    const search = searchParams.get('search')

    const skip = (page - 1) * limit

    // Build where clause
    const where: any = {
      status: 'PUBLISHED',
      isApproved: true
    }

    if (category) {
      where.category = {
        name: category
      }
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } }
      ]
    }

    // Build order by clause
    let orderBy: any = { createdAt: 'desc' }
    
    switch (sort) {
      case 'trending':
        orderBy = [
          { _count: { votes: 'desc' } },
          { _count: { comments: 'desc' } },
          { createdAt: 'desc' }
        ]
        break
      case 'top':
        orderBy = { _count: { votes: 'desc' } }
        break
      case 'views':
        orderBy = { views: 'desc' }
        break
      default:
        orderBy = [
          { isPinned: 'desc' },
          { createdAt: 'desc' }
        ]
    }

    const posts = await db.post.findMany({
      where,
      orderBy,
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
        category: {
          select: {
            id: true,
            name: true,
            color: true
          }
        },
        _count: {
          select: {
            comments: true,
            votes: true
          }
        }
      }
    })

    const total = await db.post.count({ where })

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching posts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, content, categoryId, authorId } = body

    if (!title || !content || !categoryId || !authorId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    // Check if slug already exists
    const existingPost = await db.post.findUnique({
      where: { slug }
    })

    if (existingPost) {
      // Add random suffix to make unique
      const randomSuffix = Math.random().toString(36).substring(2, 8)
      body.slug = `${slug}-${randomSuffix}`
    } else {
      body.slug = slug
    }

    const post = await db.post.create({
      data: {
        title,
        content,
        slug: body.slug,
        categoryId,
        authorId,
        status: 'PUBLISHED'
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
        category: {
          select: {
            id: true,
            name: true,
            color: true
          }
        },
        _count: {
          select: {
            comments: true,
            votes: true
          }
        }
      }
    })

    return NextResponse.json(post, { status: 201 })
  } catch (error) {
    console.error('Error creating post:', error)
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    )
  }
}