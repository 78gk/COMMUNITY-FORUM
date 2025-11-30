'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/contexts/auth-context'
import { toast } from '@/hooks/use-toast'
import { 
  MessageSquare, 
  ThumbsUp, 
  ThumbsDown, 
  Reply,
  MoreHorizontal,
  Flag,
  Trash2,
  Edit,
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react'

interface User {
  id: string
  name: string
  avatar?: string
  reputation?: number
}

interface Comment {
  id: string
  content: string
  createdAt: string
  updatedAt?: string
  isApproved: boolean
  author: User
  postId: string
  parentId?: string
  replies?: Comment[]
  _count: {
    votes: number
    replies: number
  }
  userVote?: 'UP' | 'DOWN'
}

interface CommentSectionProps {
  postId: string
  comments: Comment[]
  onCommentAdded?: (comment: Comment) => void
  onCommentUpdated?: (commentId: string, content: string) => void
  onCommentDeleted?: (commentId: string) => void
  onVote?: (commentId: string, type: 'UP' | 'DOWN') => void
}

export default function CommentSection({ 
  postId, 
  comments, 
  onCommentAdded, 
  onCommentUpdated, 
  onCommentDeleted, 
  onVote 
}: CommentSectionProps) {
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [editingComment, setEditingComment] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [aiCheck, setAiCheck] = useState<{
    isChecking: boolean
    isApproved: boolean
    score?: number
    issues?: string[]
  }>({ isChecking: false, isApproved: false })
  const { user } = useAuth()

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`
    return date.toLocaleDateString()
  }

  const checkContentWithAI = async (content: string) => {
    if (!content.trim()) return

    setAiCheck({ isChecking: true, isApproved: false })
    
    try {
      // Simulate AI moderation check
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockAiResponse = {
        isApproved: true,
        score: 0.92,
        issues: []
      }
      
      setAiCheck({
        isChecking: false,
        isApproved: mockAiResponse.isApproved,
        score: mockAiResponse.score,
        issues: mockAiResponse.issues
      })
    } catch (error) {
      setAiCheck({ isChecking: false, isApproved: false })
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (newComment.trim()) {
        checkContentWithAI(newComment)
      }
    }, 800)

    return () => clearTimeout(timer)
  }, [newComment])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (replyContent.trim()) {
        checkContentWithAI(replyContent)
      }
    }, 800)

    return () => clearTimeout(timer)
  }, [replyContent])

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newComment.trim() || !aiCheck.isApproved || !user) return

    setSubmitting(true)
    
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newComment,
          postId,
          authorId: user.id
        })
      })

      if (response.ok) {
        const comment = await response.json()
        onCommentAdded?.(comment)
        setNewComment('')
        setAiCheck({ isChecking: false, isApproved: false })
        toast({
          title: "Comment posted successfully!",
          description: "Your comment has been added to the discussion.",
        })
      }
    } catch (error) {
      console.error('Error creating comment:', error)
      toast({
        title: "Error",
        description: "Failed to post comment. Please try again.",
        variant: "destructive"
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleReply = async (parentId: string) => {
    if (!replyContent.trim()) return

    setSubmitting(true)
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const reply: Comment = {
        id: Date.now().toString(),
        content: replyContent,
        createdAt: new Date().toISOString(),
        isApproved: true,
        author: { 
          id: 'current-user', 
          name: 'Current User',
          reputation: 150
        },
        postId,
        parentId,
        replies: [],
        _count: { votes: 0, replies: 0 }
      }
      
      onCommentAdded?.(reply)
      setReplyContent('')
      setReplyingTo(null)
    } catch (error) {
      console.error('Error creating reply:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async (commentId: string) => {
    if (!editContent.trim()) return

    setSubmitting(true)
    
    try {
      await new Promise(resolve => setTimeout(resolve, 800))
      onCommentUpdated?.(commentId, editContent)
      setEditingComment(null)
      setEditContent('')
    } catch (error) {
      console.error('Error updating comment:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleVote = (commentId: string, type: 'UP' | 'DOWN') => {
    onVote?.(commentId, type)
  }

  const renderComment = (comment: Comment, isReply = false) => (
    <Card key={comment.id} className={`${isReply ? 'ml-8 mt-2' : 'mb-4'}`}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={comment.author.avatar} />
            <AvatarFallback>
              {comment.author.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span className="font-medium text-sm">{comment.author.name}</span>
              {comment.author.reputation && (
                <Badge variant="secondary" className="text-xs">
                  {comment.author.reputation}
                </Badge>
              )}
              <span className="text-xs text-muted-foreground">
                {formatTimeAgo(comment.createdAt)}
              </span>
              {comment.updatedAt && (
                <span className="text-xs text-muted-foreground">(edited)</span>
              )}
            </div>
            
            {editingComment === comment.id ? (
              <div className="space-y-2">
                <Textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="min-h-[80px]"
                />
                <div className="flex space-x-2">
                  <Button 
                    size="sm" 
                    onClick={() => handleEdit(comment.id)}
                    disabled={submitting}
                  >
                    {submitting && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                    Save
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setEditingComment(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="prose prose-sm max-w-none">
                <p className="text-sm leading-relaxed">{comment.content}</p>
              </div>
            )}
            
            {editingComment !== comment.id && (
              <div className="flex items-center space-x-4 mt-3">
                <div className="flex items-center space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleVote(comment.id, 'UP')}
                    className={`h-8 px-2 ${comment.userVote === 'UP' ? 'text-green-600' : ''}`}
                  >
                    <ThumbsUp className="h-3 w-3" />
                  </Button>
                  <span className="text-xs text-muted-foreground min-w-[20px] text-center">
                    {comment._count.votes}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleVote(comment.id, 'DOWN')}
                    className={`h-8 px-2 ${comment.userVote === 'DOWN' ? 'text-red-600' : ''}`}
                  >
                    <ThumbsDown className="h-3 w-3" />
                  </Button>
                </div>
                
                {!isReply && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                    className="h-8 px-2"
                  >
                    <Reply className="h-3 w-3 mr-1" />
                    Reply
                  </Button>
                )}
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2"
                >
                  <Flag className="h-3 w-3" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2"
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </div>
            )}
            
            {/* Reply form */}
            {replyingTo === comment.id && (
              <div className="mt-3 space-y-2">
                <Textarea
                  placeholder="Write a reply..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  className="min-h-[80px]"
                />
                <div className="flex space-x-2">
                  <Button 
                    size="sm" 
                    onClick={() => handleReply(comment.id)}
                    disabled={!replyContent.trim() || submitting}
                  >
                    {submitting && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                    Reply
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setReplyingTo(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
            
            {/* Render replies */}
            {comment.replies && comment.replies.length > 0 && (
              <div className="mt-4 space-y-2">
                {comment.replies.map((reply) => renderComment(reply, true))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      {/* Comment form */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Join the Discussion</h3>
          <form onSubmit={handleSubmitComment} className="space-y-4">
            <Textarea
              placeholder={user ? "Share your thoughts..." : "Please sign in to comment"}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="min-h-[120px]"
              disabled={!user}
            />
            
            {/* AI Moderation Status */}
            {newComment.trim() && user && (
              <div className="border rounded-lg p-3 space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium">AI Moderation</span>
                  {aiCheck.isChecking && (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  )}
                </div>
                
                {aiCheck.score && !aiCheck.isChecking && (
                  <div className="flex items-center space-x-2">
                    {aiCheck.isApproved ? (
                      <CheckCircle className="h-3 w-3 text-green-500" />
                    ) : (
                      <AlertCircle className="h-3 w-3 text-red-500" />
                    )}
                    <span className="text-xs">
                      {aiCheck.isApproved ? 'Approved' : 'Needs revision'}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {Math.round(aiCheck.score * 100)}%
                    </Badge>
                  </div>
                )}
              </div>
            )}
            
            <div className="flex justify-end">
              <Button 
                type="submit"
                disabled={!newComment.trim() || !aiCheck.isApproved || submitting || !user}
              >
                {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Post Comment
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Comments list */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">
          Comments ({comments.length})
        </h3>
        
        {comments.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No comments yet</h3>
              <p className="text-muted-foreground">
                Be the first to share your thoughts!
              </p>
            </CardContent>
          </Card>
        ) : (
          comments.map((comment) => renderComment(comment))
        )}
      </div>
    </div>
  )
}