'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import CommentSection from '@/components/comment-section'
import { VoteButton } from '@/components/vote-button'
import { useAuth } from '@/contexts/auth-context'
import { toast } from '@/hooks/use-toast'
import { 
  ArrowLeft,
  MessageSquare, 
  Eye,
  ThumbsUp,
  Share,
  Bookmark,
  Flag,
  MoreHorizontal,
  Calendar,
  User
} from 'lucide-react'

interface Post {
  id: string
  title: string
  content: string
  slug: string
  views: number
  isPinned: boolean
  isLocked: boolean
  createdAt: string
  updatedAt?: string
  author: {
    name: string
    avatar?: string
    reputation?: number
  }
  category: {
    name: string
    color?: string
  }
  _count: {
    comments: number
    votes: number
  }
}

interface Comment {
  id: string
  content: string
  createdAt: string
  isApproved: boolean
  author: {
    name: string
    avatar?: string
    reputation?: number
  }
  postId: string
  parentId?: string
  replies?: Comment[]
  _count: {
    votes: number
    replies: number
  }
  userVote?: 'UP' | 'DOWN'
}

export default function PostDetail() {
  const params = useParams()
  const slug = params.slug as string
  const [post, setPost] = useState<Post | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [userVote, setUserVote] = useState<'UP' | 'DOWN' | null>(null)

  useEffect(() => {
    // Mock post data - will be replaced with API call
    const mockPost: Post = {
      id: '1',
      title: 'Welcome to our Community Forum!',
      content: `We are excited to launch our new community forum with AI-powered moderation! This platform is designed to foster meaningful discussions, share knowledge, and build a supportive community.

## Key Features

### 🤖 AI-Powered Moderation
Our advanced AI system automatically reviews all posts and comments to ensure they meet community guidelines. This helps maintain a safe and respectful environment for everyone.

### 🏷️ Organized Categories
Posts are organized into clear categories to help you find relevant discussions easily. Whether you're looking for technical support, want to share ideas, or participate in general conversations, there's a place for you.

### 🗳️ Voting System
Vote on posts and comments to help highlight the most valuable content. Quality contributions rise to the top through community voting.

### 💬 Rich Discussions
Engage in detailed conversations with nested comments, allowing for deep and organized discussions.

## Community Guidelines

1. **Be Respectful**: Treat others with kindness and respect.
2. **Stay on Topic**: Keep discussions relevant to the category.
3. **No Spam**: Avoid repetitive or low-quality content.
4. **Constructive Feedback**: Provide helpful and constructive contributions.

## Getting Started

1. **Create an Account**: Sign up to participate in discussions.
2. **Choose a Category**: Select the most appropriate category for your post.
3. **Write Quality Content**: Share thoughtful questions or insights.
4. **Engage Respectfully**: Participate in discussions constructively.

We're thrilled to have you here and look forward to building this community together!`,
      slug: 'welcome-to-community-forum',
      views: 1234,
      isPinned: true,
      isLocked: false,
      createdAt: '2024-01-15T10:30:00Z',
      author: { 
        name: 'Admin', 
        avatar: '/avatars/admin.jpg',
        reputation: 1000
      },
      category: { name: 'Announcements', color: 'bg-red-500' },
      _count: { comments: 45, votes: 89 }
    }

    const mockComments: Comment[] = [
      {
        id: '1',
        content: 'This is amazing! The AI moderation feature is exactly what our community needed. Great work!',
        createdAt: '2024-01-15T11:00:00Z',
        isApproved: true,
        author: { 
          name: 'Sarah Chen', 
          avatar: '/avatars/sarah.jpg',
          reputation: 250
        },
        postId: '1',
        replies: [
          {
            id: '2',
            content: 'I agree! The real-time moderation is really impressive.',
            createdAt: '2024-01-15T11:15:00Z',
            isApproved: true,
            author: { 
              name: 'Mike Johnson', 
              avatar: '/avatars/mike.jpg',
              reputation: 180
            },
            postId: '1',
            parentId: '1',
            _count: { votes: 5, replies: 0 }
          }
        ],
        _count: { votes: 12, replies: 1 }
      },
      {
        id: '3',
        content: 'Looking forward to participating in the discussions. The interface looks clean and intuitive!',
        createdAt: '2024-01-15T12:30:00Z',
        isApproved: true,
        author: { 
          name: 'Emily Davis', 
          reputation: 95
        },
        postId: '1',
        _count: { votes: 8, replies: 0 }
      }
    ]

    // Simulate API delay
    setTimeout(() => {
      setPost(mockPost)
      setComments(mockComments)
      setLoading(false)
    }, 1000)
  }, [slug])

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`
    return date.toLocaleDateString()
  }

  const handleCommentAdded = (newComment: Comment) => {
    setComments([newComment, ...comments])
    if (post) {
      setPost({
        ...post,
        _count: {
          ...post._count,
          comments: post._count.comments + 1
        }
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-6">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-muted rounded w-1/4" />
              <div className="h-12 bg-muted rounded" />
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-64 bg-muted rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-6">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-2xl font-bold mb-4">Post not found</h1>
            <Button onClick={() => window.history.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Back button */}
          <Button variant="ghost" onClick={() => window.history.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Forum
          </Button>

          {/* Post content */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-3">
                    {post.isPinned && (
                      <Badge variant="secondary">Pinned</Badge>
                    )}
                    <Badge 
                      variant="secondary" 
                      className={`${post.category.color} text-white`}
                    >
                      {post.category.name}
                    </Badge>
                    {post.isLocked && (
                      <Badge variant="destructive">Locked</Badge>
                    )}
                  </div>
                  
                  <h1 className="text-3xl font-bold mb-4">{post.title}</h1>
                  
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={post.author.avatar} />
                        <AvatarFallback>
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{post.author.name}</span>
                          {post.author.reputation && (
                            <Badge variant="secondary" className="text-xs">
                              {post.author.reputation}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3" />
                          <span>{formatTimeAgo(post.createdAt)}</span>
                          {post.updatedAt && (
                            <span>(edited)</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Post content */}
              <div className="prose prose-lg max-w-none">
                {post.content.split('\n').map((paragraph, index) => {
                  if (paragraph.startsWith('##')) {
                    return (
                      <h2 key={index} className="text-xl font-semibold mt-6 mb-3">
                        {paragraph.replace('##', '').trim()}
                      </h2>
                    )
                  }
                  if (paragraph.startsWith('###')) {
                    return (
                      <h3 key={index} className="text-lg font-semibold mt-4 mb-2">
                        {paragraph.replace('###', '').trim()}
                      </h3>
                    )
                  }
                  if (paragraph.startsWith('-')) {
                    return (
                      <li key={index} className="ml-4">
                        {paragraph.replace('-', '').trim()}
                      </li>
                    )
                  }
                  if (paragraph.match(/^\d+\./)) {
                    return (
                      <li key={index} className="ml-4 list-decimal">
                        {paragraph.replace(/^\d+\./, '').trim()}
                      </li>
                    )
                  }
                  if (paragraph.trim()) {
                    return (
                      <p key={index} className="mb-4 leading-relaxed">
                        {paragraph}
                      </p>
                    )
                  }
                  return null
                })}
              </div>
              
              <Separator />
              
              {/* Post actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <VoteButton
                    itemId={post.id}
                    itemType="post"
                    initialVotes={post._count.votes}
                    onVoteChange={(newVotes, userVote) => {
                      setPost({
                        ...post,
                        _count: {
                          ...post._count,
                          votes: newVotes
                        }
                      })
                    }}
                  />
                  
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Eye className="h-4 w-4" />
                    <span>{post.views} views</span>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <MessageSquare className="h-4 w-4" />
                    <span>{post._count.comments} comments</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm">
                    <Share className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Bookmark className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Flag className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comments section */}
          <CommentSection
            postId={post.id}
            comments={comments}
            onCommentAdded={handleCommentAdded}
            onVote={handleCommentVote}
          />
        </div>
      </div>
    </div>
  )
}