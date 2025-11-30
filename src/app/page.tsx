'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import PostCreationModal from '@/components/post-creation-modal'
import { LoginForm } from '@/components/login-form'
import { VoteButton } from '@/components/vote-button'
import { useAuth } from '@/contexts/auth-context'
import { toast } from '@/hooks/use-toast'
import { 
  MessageSquare, 
  TrendingUp, 
  Clock, 
  Search, 
  Plus,
  Eye,
  ThumbsUp,
  User,
  Hash,
  Star,
  Filter
} from 'lucide-react'

interface Category {
  id: string
  name: string
  description?: string
  color?: string
  icon?: string
  postCount: number
}

interface Post {
  id: string
  title: string
  content: string
  slug: string
  views: number
  isPinned: boolean
  createdAt: string
  author: {
    name: string
    avatar?: string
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

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('recent')
  const [categories, setCategories] = useState<Category[]>([])
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Fetch categories
        const categoriesResponse = await fetch('/api/categories')
        if (categoriesResponse.ok) {
          const categoriesData = await categoriesResponse.json()
          setCategories(categoriesData)
        } else {
          // Fallback mock categories
          const mockCategories: Category[] = [
            { id: '1', name: 'General Discussion', description: 'General topics and conversations', color: 'bg-blue-500', icon: 'MessageSquare', postCount: 156 },
            { id: '2', name: 'Technical Support', description: 'Get help with technical issues', color: 'bg-green-500', icon: 'HelpCircle', postCount: 89 },
            { id: '3', name: 'Feature Requests', description: 'Suggest new features and improvements', color: 'bg-purple-500', icon: 'Lightbulb', postCount: 67 },
            { id: '4', name: 'Announcements', description: 'Official announcements and updates', color: 'bg-red-500', icon: 'Bell', postCount: 23 },
            { id: '5', name: 'Community Projects', description: 'Share and discuss community projects', color: 'bg-yellow-500', icon: 'Users', postCount: 45 }
          ]
          setCategories(mockCategories)
        }

        // Fetch posts with search and sort
        const postsResponse = await fetch(`/api/posts?sort=${activeTab}&limit=10${searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ''}`)
        if (postsResponse.ok) {
          const postsData = await postsResponse.json()
          setPosts(postsData.posts || [])
        } else {
          // Fallback mock posts
          const mockPosts: Post[] = [
            {
              id: '1',
              title: 'Welcome to our Community Forum!',
              content: 'We are excited to launch our new community forum with AI-powered moderation...',
              slug: 'welcome-to-community-forum',
              views: 1234,
              isPinned: true,
              createdAt: '2024-01-15T10:30:00Z',
              author: { name: 'Admin', avatar: '/avatars/admin.jpg' },
              category: { name: 'Announcements', color: 'bg-red-500' },
              _count: { comments: 45, votes: 89 }
            }
          ]
          setPosts(mockPosts)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        // Set fallback data on error
        const mockPosts: Post[] = [
          {
            id: '1',
            title: 'Welcome to our Community Forum!',
            content: 'We are excited to launch our new community forum with AI-powered moderation...',
            slug: 'welcome-to-community-forum',
            views: 1234,
            isPinned: true,
            createdAt: '2024-01-15T10:30:00Z',
            author: { name: 'Admin', avatar: '/avatars/admin.jpg' },
            category: { name: 'Announcements', color: 'bg-red-500' },
            _count: { comments: 45, votes: 89 }
          }
        ]
        setPosts(mockPosts)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [activeTab, searchQuery])

  const handlePostCreated = (newPost: Post) => {
    setPosts([newPost, ...posts])
    toast({
      title: "Post created successfully!",
      description: "Your post has been published to the community.",
    })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-bold">Community Forum</h1>
              </div>
              <Badge variant="secondary" className="hidden sm:inline-flex">
                AI Moderated
              </Badge>
              <Button variant="ghost" size="sm" asChild>
                <a href="/showcase">Demo</a>
              </Button>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search posts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              <LoginForm />
              {user && (
                <Button onClick={() => setIsCreateModalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Post
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Categories */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Hash className="h-5 w-5 mr-2" />
                  Categories
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {categories.map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-accent cursor-pointer transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${category.color}`} />
                      <div>
                        <p className="font-medium text-sm">{category.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {category.postCount} posts
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Forum Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Posts</span>
                  <span className="font-medium">1,234</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Users</span>
                  <span className="font-medium">5,678</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Active Now</span>
                  <span className="font-medium text-green-600">142</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <div className="flex items-center justify-between">
                <TabsList>
                  <TabsTrigger value="recent">Recent</TabsTrigger>
                  <TabsTrigger value="trending">Trending</TabsTrigger>
                  <TabsTrigger value="top">Top</TabsTrigger>
                </TabsList>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </div>

              <TabsContent value={activeTab} className="space-y-4">
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Card key={i} className="animate-pulse">
                        <CardContent className="p-6">
                          <div className="space-y-3">
                            <div className="h-4 bg-muted rounded w-3/4" />
                            <div className="h-3 bg-muted rounded w-1/2" />
                            <div className="h-3 bg-muted rounded w-2/3" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : posts.length === 0 ? (
                  <Card>
                    <CardContent className="p-12 text-center">
                      <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium mb-2">No posts found</h3>
                      <p className="text-muted-foreground mb-4">
                        {searchQuery ? 'Try adjusting your search terms' : 'Be the first to start a conversation!'}
                      </p>
                      <Button onClick={() => setIsCreateModalOpen(true)}>Start a Discussion</Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {posts.map((post) => (
                      <Card key={post.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => window.location.href = `/posts/${post.slug}`}>
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                {post.isPinned && (
                                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                )}
                                <Badge 
                                  variant="secondary" 
                                  className={`text-xs ${post.category.color}`}
                                >
                                  {post.category.name}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(post.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              
                              <h3 className="text-lg font-semibold mb-2 hover:text-primary">
                                {post.title}
                              </h3>
                              
                              <p className="text-muted-foreground mb-3 line-clamp-2">
                                {post.content}
                              </p>
                              
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                  <div className="flex items-center space-x-2">
                                    <Avatar className="h-6 w-6">
                                      <AvatarImage src={post.author.avatar} />
                                      <AvatarFallback>
                                        <User className="h-3 w-3" />
                                      </AvatarFallback>
                                    </Avatar>
                                    <span className="text-sm text-muted-foreground">
                                      {post.author.name}
                                    </span>
                                  </div>
                                  
                                  <div className="flex items-center space-x-2">
                                    <VoteButton
                                      itemId={post.id}
                                      itemType="post"
                                      initialVotes={post._count.votes}
                                      size="sm"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      <PostCreationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onPostCreated={handlePostCreated}
      />
    </div>
  )
}