import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  // Create categories
  const generalCategory = await prisma.category.upsert({
    where: { name: 'General Discussion' },
    update: {},
    create: {
      name: 'General Discussion',
      description: 'General topics and conversations',
      color: 'bg-blue-500',
      icon: 'MessageSquare'
    }
  })

  const techSupportCategory = await prisma.category.upsert({
    where: { name: 'Technical Support' },
    update: {},
    create: {
      name: 'Technical Support',
      description: 'Get help with technical issues',
      color: 'bg-green-500',
      icon: 'HelpCircle'
    }
  })

  const featureRequestsCategory = await prisma.category.upsert({
    where: { name: 'Feature Requests' },
    update: {},
    create: {
      name: 'Feature Requests',
      description: 'Suggest new features and improvements',
      color: 'bg-purple-500',
      icon: 'Lightbulb'
    }
  })

  const announcementsCategory = await prisma.category.upsert({
    where: { name: 'Announcements' },
    update: {},
    create: {
      name: 'Announcements',
      description: 'Official announcements and updates',
      color: 'bg-red-500',
      icon: 'Bell'
    }
  })

  const communityProjectsCategory = await prisma.category.upsert({
    where: { name: 'Community Projects' },
    update: {},
    create: {
      name: 'Community Projects',
      description: 'Share and discuss community projects',
      color: 'bg-yellow-500',
      icon: 'Users'
    }
  })

  // Create users
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@forum.com' },
    update: {},
    create: {
      email: 'admin@forum.com',
      name: 'Admin',
      reputation: 1000,
      role: 'ADMIN'
    }
  })

  const regularUser = await prisma.user.upsert({
    where: { email: 'user@forum.com' },
    update: {},
    create: {
      email: 'user@forum.com',
      name: 'Community Member',
      reputation: 150,
      role: 'USER'
    }
  })

  // Create posts
  const welcomePost = await prisma.post.create({
    data: {
      title: 'Welcome to our Community Forum!',
      content: `We are excited to launch our new community forum with AI-powered moderation! This platform is designed to foster meaningful discussions, share knowledge, and build a supportive community.

## Key Features

### 🤖 AI-Powered Moderation
Our advanced AI system automatically reviews all posts and comments to ensure they meet community guidelines.

### 🏷️ Organized Categories
Posts are organized into clear categories to help you find relevant discussions easily.

### 🗳️ Voting System
Vote on posts and comments to help highlight the most valuable content.

### 💬 Rich Discussions
Engage in detailed conversations with nested comments.

## Getting Started

1. Create an account to participate
2. Choose the right category for your post
3. Write quality content
4. Engage respectfully with others

We're thrilled to have you here!`,
      slug: 'welcome-to-community-forum',
      authorId: adminUser.id,
      categoryId: announcementsCategory.id,
      isPinned: true,
      status: 'PUBLISHED',
      views: 1234
    }
  })

  const gettingStartedPost = await prisma.post.create({
    data: {
      title: 'How to get started with our platform?',
      content: `New to our platform? Here's a comprehensive guide to help you get started and make the most of your experience.

## Creating Your Account

1. Click on the Sign Up button
2. Fill in your details
3. Verify your email
4. Complete your profile

## Navigating the Forum

- **Homepage**: View recent posts and announcements
- **Categories**: Browse posts by topic
- **Search**: Find specific content
- **Your Profile**: Manage your posts and settings

## Posting Guidelines

- Be respectful and constructive
- Stay on topic
- Use appropriate categories
- Follow community guidelines

Need help? Feel free to ask in the Technical Support category!`,
      slug: 'how-to-get-started',
      authorId: regularUser.id,
      categoryId: generalCategory.id,
      status: 'PUBLISHED',
      views: 856
    }
  })

  const bestPracticesPost = await prisma.post.create({
    data: {
      title: 'Best practices for community engagement',
      content: `Learn how to effectively engage with our community and build meaningful connections.

## Communication Tips

### Be Constructive
- Provide helpful feedback
- Share your knowledge
- Ask thoughtful questions

### Stay Respectful
- Listen to different perspectives
- Avoid personal attacks
- Keep discussions civil

### Add Value
- Share relevant resources
- Contribute to discussions
- Help others when possible

## Community Etiquette

- Read before posting
- Search for existing topics
- Use clear titles
- Format your posts for readability

Remember: We're all here to learn and grow together!`,
      slug: 'best-practices-engagement',
      authorId: regularUser.id,
      categoryId: generalCategory.id,
      status: 'PUBLISHED',
      views: 642
    }
  })

  // Create comments
  await prisma.comment.create({
    data: {
      content: 'This is amazing! The AI moderation feature is exactly what our community needed. Great work!',
      authorId: regularUser.id,
      postId: welcomePost.id
    }
  })

  await prisma.comment.create({
    data: {
      content: 'Looking forward to participating in the discussions. The interface looks clean and intuitive!',
      authorId: regularUser.id,
      postId: welcomePost.id
    }
  })

  await prisma.comment.create({
    data: {
      content: 'Great guide! This really helped me understand how to use the platform effectively.',
      authorId: regularUser.id,
      postId: gettingStartedPost.id
    }
  })

  // Create some votes
  await prisma.vote.create({
    data: {
      type: 'UP',
      userId: regularUser.id,
      postId: welcomePost.id
    }
  })

  await prisma.vote.create({
    data: {
      type: 'UP',
      userId: regularUser.id,
      postId: gettingStartedPost.id
    }
  })

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })