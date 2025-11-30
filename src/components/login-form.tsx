'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/auth-context'
import { Loader2, MessageSquare } from 'lucide-react'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const { login, isLoading, user } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (email && name) {
      await login(email, name)
      setIsOpen(false)
      setEmail('')
      setName('')
    }
  }

  if (user) {
    return (
      <div className="flex items-center space-x-4">
        <span className="text-sm font-medium">Welcome, {user.name}</span>
        <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
          Switch User
        </Button>
      </div>
    )
  }

  return (
    <>
      <Button onClick={() => setIsOpen(true)} size="sm">
        <MessageSquare className="h-4 w-4 mr-2" />
        Sign In
      </Button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Sign In to Forum</CardTitle>
              <CardDescription>
                Enter your email and name to join the community
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Your Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="flex space-x-2">
                  <Button type="submit" disabled={isLoading} className="flex-1">
                    {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Sign In
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsOpen(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}