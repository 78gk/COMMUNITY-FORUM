'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/contexts/auth-context'
import { 
  MessageSquare, 
  Plus,
  AlertCircle,
  CheckCircle,
  Loader2
} from 'lucide-react'

interface Category {
  id: string
  name: string
  description?: string
  color?: string
}

interface PostCreationModalProps {
  isOpen: boolean
  onClose: () => void
  onPostCreated?: (post: any) => void
}

export default function PostCreationModal({ isOpen, onClose, onPostCreated }: PostCreationModalProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [aiCheck, setAiCheck] = useState<{
    isChecking: boolean
    isApproved: boolean
    score?: number
    issues?: string[]
  }>({ isChecking: false, isApproved: false })
  const { user } = useAuth()

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories')
        if (response.ok) {
          const categoriesData = await response.json()
          setCategories(categoriesData)
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
        // Fallback to mock data
        const mockCategories: Category[] = [
          { id: '1', name: 'General Discussion', description: 'General topics and conversations', color: 'bg-blue-500' },
          { id: '2', name: 'Technical Support', description: 'Get help with technical issues', color: 'bg-green-500' },
          { id: '3', name: 'Feature Requests', description: 'Suggest new features and improvements', color: 'bg-purple-500' },
          { id: '4', name: 'Community Projects', description: 'Share and discuss community projects', color: 'bg-yellow-500' }
        ]
        setCategories(mockCategories)
      }
    }

    fetchCategories()
  }, [])

  const validateForm = () => {
    return title.trim().length > 0 && content.trim().length > 0 && categoryId.length > 0
  }

  const checkContentWithAI = async () => {
    if (!title.trim() || !content.trim()) return

    setAiCheck({ isChecking: true, isApproved: false })
    
    try {
      const response = await fetch('/api/moderate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `Title: ${title}\n\nContent: ${content}`,
          type: 'post'
        })
      })

      if (!response.ok) {
        throw new Error('Moderation check failed')
      }

      const moderationResult = await response.json()
      
      setAiCheck({
        isChecking: false,
        isApproved: moderationResult.isApproved,
        score: moderationResult.score,
        issues: moderationResult.issues || []
      })
    } catch (error) {
      console.error('AI moderation error:', error)
      setAiCheck({ isChecking: false, isApproved: false })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !aiCheck.isApproved) return

    setIsSubmitting(true)
    
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          categoryId,
          authorId: user?.id || 'anonymous'
        })
      })

      if (!response.ok) {
        throw new Error('Failed to create post')
      }

      const newPost = await response.json()
      
      onPostCreated?.(newPost)
      
      // Reset form
      setTitle('')
      setContent('')
      setCategoryId('')
      setAiCheck({ isChecking: false, isApproved: false })
      onClose()
    } catch (error) {
      console.error('Error creating post:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (title.trim() && content.trim()) {
        checkContentWithAI()
      }
    }, 1000)

    return () => clearTimeout(timer)
  }, [title, content])

  if (!user) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <MessageSquare className="h-5 w-5 mr-2" />
              Sign In Required
            </DialogTitle>
            <DialogDescription>
              You need to sign in to create posts. Please sign in to join the community discussion.
            </DialogDescription>
          </DialogHeader>
          <div className="text-center py-6">
            <p className="text-muted-foreground mb-4">
              Sign in with your email and name to start posting.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <MessageSquare className="h-5 w-5 mr-2" />
            Create New Post
          </DialogTitle>
          <DialogDescription>
            Share your thoughts with the community. All posts are reviewed by AI moderation.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${category.color}`} />
                      <span>{category.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Enter your post title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
            />
            <div className="text-xs text-muted-foreground">
              {title.length}/200 characters
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              placeholder="Write your post content here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              maxLength={5000}
            />
            <div className="text-xs text-muted-foreground">
              {content.length}/5000 characters
            </div>
          </div>

          {/* AI Moderation Status */}
          {(title.trim() || content.trim()) && (
            <div className="border rounded-lg p-4 space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">AI Moderation Status</span>
                {aiCheck.isChecking && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
              </div>
              
              {aiCheck.isChecking && (
                <p className="text-xs text-muted-foreground">
                  Analyzing content for community guidelines...
                </p>
              )}
              
              {aiCheck.score && !aiCheck.isChecking && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    {aiCheck.isApproved ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span className="text-sm">
                      {aiCheck.isApproved ? 'Content approved' : 'Content needs revision'}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      Score: {Math.round(aiCheck.score * 100)}%
                    </Badge>
                  </div>
                  
                  {aiCheck.issues && aiCheck.issues.length > 0 && (
                    <div className="text-xs text-red-600 space-y-1">
                      {aiCheck.issues.map((issue, index) => (
                        <div key={index}>• {issue}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!validateForm() || !aiCheck.isApproved || isSubmitting}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Create Post
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}