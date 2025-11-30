'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ThumbsUp, ThumbsDown } from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'
import { toast } from '@/hooks/use-toast'

interface VoteButtonProps {
  itemId: string
  itemType: 'post' | 'comment'
  initialVotes?: number
  initialUserVote?: 'UP' | 'DOWN'
  onVoteChange?: (newVotes: number, userVote: 'UP' | 'DOWN' | null) => void
  size?: 'sm' | 'default' | 'lg'
  showNumbers?: boolean
}

export function VoteButton({ 
  itemId, 
  itemType, 
  initialVotes = 0, 
  initialUserVote,
  onVoteChange,
  size = 'default',
  showNumbers = true 
}: VoteButtonProps) {
  const [votes, setVotes] = useState(initialVotes)
  const [userVote, setUserVote] = useState<'UP' | 'DOWN' | null>(initialUserVote || null)
  const [isLoading, setIsLoading] = useState(false)
  const { user } = useAuth()

  const handleVote = async (type: 'UP' | 'DOWN') => {
    if (!user || isLoading) return

    setIsLoading(true)
    
    try {
      const response = await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          userId: user.id,
          [itemType === 'post' ? 'postId' : 'commentId']: itemId
        })
      })

      if (response.ok) {
        const result = await response.json()
        
        let newVotes = votes
        let newUserVote: 'UP' | 'DOWN' | null = type

        if (result.action === 'removed') {
          newVotes = userVote === 'UP' ? votes - 1 : votes + 1
          newUserVote = null
        } else if (result.action === 'updated') {
          newVotes = userVote === 'UP' 
            ? (type === 'DOWN' ? votes - 2 : votes)
            : (type === 'UP' ? votes + 2 : votes)
          newUserVote = type
        } else if (result.action === 'created') {
          newVotes = type === 'UP' ? votes + 1 : votes - 1
          newUserVote = type
        }

        setVotes(newVotes)
        setUserVote(newUserVote)
        onVoteChange?.(newVotes, newUserVote)
      }
    } catch (error) {
      console.error('Error voting:', error)
      toast({
        title: "Error",
        description: "Failed to vote. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const sizeClasses = {
    sm: 'h-6 w-6 px-1',
    default: 'h-8 w-8 px-2',
    lg: 'h-10 w-10 px-3'
  }

  const iconSize = {
    sm: 'h-3 w-3',
    default: 'h-4 w-4',
    lg: 'h-5 w-5'
  }

  return (
    <div className="flex items-center space-x-1">
      <Button
        variant="ghost"
        size={size}
        onClick={() => handleVote('UP')}
        disabled={!user || isLoading}
        className={`${sizeClasses[size]} ${userVote === 'UP' ? 'text-green-600' : ''}`}
      >
        <ThumbsUp className={iconSize[size]} />
      </Button>
      
      {showNumbers && (
        <span className="text-sm font-medium min-w-[20px] text-center">
          {votes}
        </span>
      )}
      
      <Button
        variant="ghost"
        size={size}
        onClick={() => handleVote('DOWN')}
        disabled={!user || isLoading}
        className={`${sizeClasses[size]} ${userVote === 'DOWN' ? 'text-red-600' : ''}`}
      >
        <ThumbsDown className={iconSize[size]} />
      </Button>
    </div>
  )
}