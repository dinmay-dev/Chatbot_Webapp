'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Types
interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  isActive: boolean;
  avatar?: string;
}

interface AIModel {
  id: string;
  name: string;
  provider: string;
  modelId: string;
  description?: string;
  systemPrompt?: string;
  maxTokens: number;
  temperature: number;
  topP: number;
  isActive: boolean;
  isFree: boolean;
  sortOrder: number;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  tokens: number;
  createdAt: string;
}

interface Conversation {
  id: string;
  title: string;
  userId: string;
  modelId: string;
  createdAt: string;
  updatedAt: string;
  model: AIModel;
  messages: Message[];
}

interface Theme {
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  borderRadius: string;
  fontFamily: string;
}

// Helper functions
const generateId = () => Math.random().toString(36).substring(7);

// Icons
const Icons = {
  Send: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
  ),
  Plus: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  ),
  Trash: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  ),
  Settings: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  Menu: () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  ),
  X: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  User: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  Shield: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  Database: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
    </svg>
  ),
  Palette: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
    </svg>
  ),
  BarChart: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
  Key: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
    </svg>
  ),
  LogOut: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  ),
  Sparkles: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  ),
  MessageSquare: () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  ),
  ChevronDown: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  ),
  Edit: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  ),
  Bot: () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
};

// Main App Component
export default function ChatApp() {
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
  const [authError, setAuthError] = useState('');

  // App state
  const [view, setView] = useState<'chat' | 'admin'>('chat');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [adminTab, setAdminTab] = useState<'models' | 'users' | 'settings' | 'theme' | 'apikeys' | 'analytics'>('models');

  // Chat state
  const [models, setModels] = useState<AIModel[]>([]);
  const [selectedModel, setSelectedModel] = useState<AIModel | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');

  // Admin state
  const [users, setUsers] = useState<any[]>([]);
  const [adminSettings, setAdminSettings] = useState<Record<string, string>>({});
  const [theme, setTheme] = useState<Theme>({
    primaryColor: '#10b981',
    accentColor: '#8b5cf6',
    backgroundColor: '#0f172a',
    textColor: '#f8fafc',
    borderRadius: '0.75rem',
    fontFamily: 'Inter'
  });
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>({});

  // Model editing
  const [editingModel, setEditingModel] = useState<AIModel | null>(null);
  const [modelForm, setModelForm] = useState({
    name: '',
    provider: 'openai',
    modelId: '',
    description: '',
    systemPrompt: '',
    maxTokens: 4096,
    temperature: 0.7,
    topP: 1.0,
    isActive: true,
    isFree: true
  });

  // API Keys form
  const [newApiKey, setNewApiKey] = useState({ openai: '', anthropic: '', openaiBaseUrl: '', anthropicBaseUrl: '' });

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  // Load initial data when user changes
  useEffect(() => {
    if (user) {
      fetchModels();
      fetchConversations();
      if (user.role === 'admin') {
        fetchUsers();
        fetchAdminSettings();
        fetchTheme();
        fetchApiKeys();
        fetchAnalytics();
      }
    }
  }, [user]);

  // Auto-select first model
  useEffect(() => {
    if (models.length > 0 && !selectedModel) {
      const activeModel = models.find(m => m.isActive) || models[0];
      setSelectedModel(activeModel);
    }
  }, [models]);

  // API fetch functions
  const fetchModels = async () => {
    try {
      const res = await fetch('/api/models');
      const data = await res.json();
      setModels(data);
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await fetch(`/api/conversations?userId=${user?.id}`);
      const data = await res.json();
      setConversations(data);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error('Failed to load users:', error);
    }
  };

  const fetchAdminSettings = async () => {
    try {
      const res = await fetch('/api/admin');
      const data = await res.json();
      setAdminSettings(data);
    } catch (error) {
      console.error('Failed to load admin settings:', error);
    }
  };

  const fetchTheme = async () => {
    try {
      const res = await fetch('/api/theme');
      const data = await res.json();
      setTheme(data);
    } catch (error) {
      console.error('Failed to load theme:', error);
    }
  };

  const fetchApiKeys = async () => {
    try {
      const res = await fetch('/api/keys');
      const data = await res.json();
      setApiKeys(data);
    } catch (error) {
      console.error('Failed to load API keys:', error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/analytics');
      const data = await res.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  };

  // Auth handlers
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...authForm, action: authMode })
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed');
        return;
      }

      setUser(data.user);
      setAuthForm({ email: '', password: '', name: '' });
    } catch (error) {
      setAuthError('Network error. Please try again.');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setConversations([]);
    setCurrentConversation(null);
    setMessages([]);
    setView('chat');
  };

  // Chat handlers
  const createConversation = async () => {
    if (!selectedModel || !user) return;

    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'New Chat',
          userId: user.id,
          modelId: selectedModel.id
        })
      });

      const data = await res.json();
      setConversations(prev => [data, ...prev]);
      setCurrentConversation(data);
      setMessages([]);
    } catch (error) {
      console.error('Failed to create conversation:', error);
    }
  };

  const selectConversation = async (conv: Conversation) => {
    try {
      const res = await fetch(`/api/conversations/${conv.id}`);
      const data = await res.json();
      setCurrentConversation(data);
      setMessages(data.messages || []);
      if (data.model) setSelectedModel(data.model);
    } catch (error) {
      console.error('Failed to load conversation:', error);
    }
  };

  const deleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!id || id === 'undefined') {
      console.error('Invalid conversation ID');
      return;
    }
    try {
      await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
      setConversations(prev => prev.filter(c => c.id !== id));
      if (currentConversation?.id === id) {
        setCurrentConversation(null);
        setMessages([]);
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  const saveMessage = async (conversationId: string, role: string, content: string) => {
    if (!conversationId || conversationId === 'undefined') {
      console.error('Invalid conversation ID for saving message');
      return;
    }
    try {
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId,
          role,
          content,
          tokens: content.length
        })
      });
    } catch (error) {
      console.error('Failed to save message:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !selectedModel || isStreaming || !user) return;

    const userMessage = inputMessage;
    setInputMessage('');

    // Create conversation if needed
    let convId = currentConversation?.id;
    if (!convId) {
      try {
        const res = await fetch('/api/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: userMessage.slice(0, 30) + (userMessage.length > 30 ? '...' : ''),
            userId: user.id,
            modelId: selectedModel.id
          })
        });

        if (!res.ok) {
          throw new Error('Failed to create conversation');
        }

        const data = await res.json();

        if (!data.id) {
          throw new Error('Conversation created but no ID returned');
        }

        convId = data.id;
        setCurrentConversation(data);
        setConversations(prev => [data, ...prev]);
      } catch (error) {
        console.error('Failed to create conversation:', error);
        return;
      }
    }

    // Validate convId before proceeding
    if (!convId) {
      console.error('No valid conversation ID');
      return;
    }

    // Add user message to UI
    const tempUserMessage: Message = {
      id: generateId(),
      role: 'user',
      content: userMessage,
      tokens: userMessage.length,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMessage]);
    await saveMessage(convId, 'user', userMessage);

    // Prepare messages for API
    const chatMessages = [
      ...messages.map(m => ({ role: m.role, content: m.content })),
      { role: 'user' as const, content: userMessage }
    ];

    // Stream response
    setIsStreaming(true);
    setStreamingContent('');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatMessages,
          model: {
            provider: selectedModel.provider,
            modelId: selectedModel.modelId,
            systemPrompt: selectedModel.systemPrompt,
            maxTokens: selectedModel.maxTokens,
            temperature: selectedModel.temperature,
            topP: selectedModel.topP
          }
        })
      });

      if (!response.ok) {
        throw new Error('Chat request failed');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      let fullContent = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = new TextDecoder().decode(value);
        fullContent += chunk;
        setStreamingContent(fullContent);
      }

      // Add assistant message
      const tempAssistantMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: fullContent,
        tokens: fullContent.length,
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, tempAssistantMessage]);
      await saveMessage(convId, 'assistant', fullContent);
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setIsStreaming(false);
      setStreamingContent('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Admin handlers
  const saveModel = async () => {
    try {
      const url = editingModel ? `/api/models/${editingModel.id}` : '/api/models';
      const method = editingModel ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(modelForm)
      });

      if (res.ok) {
        fetchModels();
        setEditingModel(null);
        setModelForm({
          name: '',
          provider: 'openai',
          modelId: '',
          description: '',
          systemPrompt: '',
          maxTokens: 4096,
          temperature: 0.7,
          topP: 1.0,
          isActive: true,
          isFree: true
        });
      }
    } catch (error) {
      console.error('Failed to save model:', error);
    }
  };

  const deleteModel = async (id: string) => {
    try {
      await fetch(`/api/models/${id}`, { method: 'DELETE' });
      fetchModels();
    } catch (error) {
      console.error('Failed to delete model:', error);
    }
  };

  const editModel = (model: AIModel) => {
    setEditingModel(model);
    setModelForm({
      name: model.name,
      provider: model.provider,
      modelId: model.modelId,
      description: model.description || '',
      systemPrompt: model.systemPrompt || '',
      maxTokens: model.maxTokens,
      temperature: model.temperature,
      topP: model.topP,
      isActive: model.isActive,
      isFree: model.isFree
    });
  };

  const saveAdminSettings = async () => {
    try {
      await fetch('/api/admin', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adminSettings)
      });
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const saveTheme = async () => {
    try {
      await fetch('/api/theme', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(theme)
      });
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  };

  const saveApiKey = async (provider: string, key: string, baseUrl?: string) => {
    try {
      const body: any = { provider };
      if (key) body.key = key;
      if (baseUrl !== undefined) body.baseUrl = baseUrl;

      await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      fetchApiKeys();
    } catch (error) {
      console.error('Failed to save API key:', error);
    }
  };

  const toggleUserStatus = async (userId: string, isActive: boolean) => {
    try {
      await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive })
      });
      fetchUsers();
    } catch (error) {
      console.error('Failed to update user:', error);
    }
  };

  const changeUserRole = async (userId: string, role: string) => {
    try {
      await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
      });
      fetchUsers();
    } catch (error) {
      console.error('Failed to update user role:', error);
    }
  };

  const seedDatabase = async () => {
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        fetchModels();
        alert('Database seeded successfully!');
      }
    } catch (error) {
      console.error('Failed to seed database:', error);
    }
  };

  // Auth Screen
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md">
          <div className="glass rounded-2xl p-8">
            <div className="text-center mb-8">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent mb-4"
              >
                <Icons.Bot />
              </motion.div>
              <h1 className="text-3xl font-bold gradient-text">AI Chat Hub</h1>
              <p className="text-muted-foreground mt-2">Multi-model AI assistant platform</p>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-sm font-medium mb-2">Name</label>
                  <input
                    type="text"
                    value={authForm.name}
                    onChange={e => setAuthForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary outline-none transition-all"
                    placeholder="Your name"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={authForm.email}
                  onChange={e => setAuthForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary outline-none transition-all"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <input
                  type="password"
                  value={authForm.password}
                  onChange={e => setAuthForm(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
              {authError && <p className="text-destructive text-sm">{authError}</p>}
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
              >
                {authMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => setAuthMode(prev => prev === 'login' ? 'signup' : 'login')}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
              </button>
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <button
                onClick={seedDatabase}
                className="w-full py-2 px-4 rounded-xl bg-secondary text-sm hover:bg-secondary/80 transition-colors"
              >
                Initialize Database (First Time Setup)
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Main App
  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            className="w-72 sidebar-gradient border-r border-border flex flex-col z-20"
          >
            <div className="p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Icons.Bot />
                </div>
                <div>
                  <h1 className="font-bold gradient-text">AI Chat Hub</h1>
                  <p className="text-xs text-muted-foreground">{models.length} models available</p>
                </div>
              </div>
            </div>

            <div className="p-4">
              <button
                onClick={createConversation}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <Icons.Plus />
                New Chat
              </button>
            </div>

            <div className="px-4 mb-4">
              <label className="block text-xs font-medium text-muted-foreground mb-2">Model</label>
              <select
                value={selectedModel?.id || ''}
                onChange={e => {
                  const model = models.find(m => m.id === e.target.value);
                  setSelectedModel(model || null);
                }}
                className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary outline-none appearance-none cursor-pointer"
              >
                {models.filter(m => m.isActive).map(model => (
                  <option key={model.id} value={model.id}>
                    {model.name} ({model.provider})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 overflow-y-auto px-2">
              <div className="px-2 py-2 text-xs font-medium text-muted-foreground">Recent Chats</div>
              <div className="space-y-1">
                {conversations.map(conv => (
                  <div
                    key={conv.id}
                    onClick={() => selectConversation(conv)}
                    className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${
                      currentConversation?.id === conv.id ? 'bg-primary/10 border border-primary/30' : 'hover:bg-secondary'
                    }`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <Icons.MessageSquare />
                      <span className="truncate text-sm">{conv.title}</span>
                    </div>
                    <button
                      onClick={e => deleteConversation(conv.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/20 rounded transition-all"
                    >
                      <Icons.Trash />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                    <Icons.User />
                  </div>
                  <div>
                    <div className="font-medium text-sm">{user.name}</div>
                    <div className="text-xs text-muted-foreground">{user.role}</div>
                  </div>
                </div>
                <div className="flex gap-1">
                  {user.role === 'admin' && (
                    <button
                      onClick={() => setView(prev => prev === 'chat' ? 'admin' : 'chat')}
                      className="p-2 hover:bg-secondary rounded-lg transition-colors"
                      title={view === 'admin' ? 'Back to Chat' : 'Admin Panel'}
                    >
                      {view === 'admin' ? <Icons.MessageSquare /> : <Icons.Settings />}
                    </button>
                  )}
                  <button onClick={handleLogout} className="p-2 hover:bg-destructive/20 rounded-lg transition-colors" title="Logout">
                    <Icons.LogOut />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative">
        <div className="flex items-center justify-between p-4 border-b border-border glass">
          <button onClick={() => setSidebarOpen(prev => !prev)} className="p-2 hover:bg-secondary rounded-lg transition-colors">
            {sidebarOpen ? <Icons.X /> : <Icons.Menu />}
          </button>
          <div className="flex items-center gap-2">
            {selectedModel && (
              <>
                <div className={`w-2 h-2 rounded-full ${selectedModel.isActive ? 'bg-primary' : 'bg-muted-foreground'}`} />
                <span className="text-sm font-medium">{selectedModel.name}</span>
                <span className="text-xs text-muted-foreground">({selectedModel.provider})</span>
              </>
            )}
          </div>
          <div className="w-10" />
        </div>

        {view === 'admin' ? (
          <AdminPanel
            adminTab={adminTab}
            setAdminTab={setAdminTab}
            models={models}
            editingModel={editingModel}
            modelForm={modelForm}
            setModelForm={setModelForm}
            saveModel={saveModel}
            deleteModel={deleteModel}
            editModel={editModel}
            users={users}
            toggleUserStatus={toggleUserStatus}
            changeUserRole={changeUserRole}
            adminSettings={adminSettings}
            setAdminSettings={setAdminSettings}
            saveAdminSettings={saveAdminSettings}
            theme={theme}
            setTheme={setTheme}
            saveTheme={saveTheme}
            apiKeys={apiKeys}
            newApiKey={newApiKey}
            setNewApiKey={setNewApiKey}
            saveApiKey={saveApiKey}
            analytics={analytics}
            Icons={Icons}
            cancelEdit={() => {
              setEditingModel(null);
              setModelForm({
                name: '',
                provider: 'openai',
                modelId: '',
                description: '',
                systemPrompt: '',
                maxTokens: 4096,
                temperature: 0.7,
                topP: 1.0,
                isActive: true,
                isFree: true
              });
            }}
          />
        ) : (
          <ChatView
            messages={messages}
            streamingContent={streamingContent}
            isStreaming={isStreaming}
            inputMessage={inputMessage}
            setInputMessage={setInputMessage}
            sendMessage={sendMessage}
            handleKeyDown={handleKeyDown}
            messagesEndRef={messagesEndRef}
            inputRef={inputRef}
            selectedModel={selectedModel}
            Icons={Icons}
          />
        )}
      </div>
    </div>
  );
}

// Chat View Component
function ChatView({ messages, streamingContent, isStreaming, inputMessage, setInputMessage, sendMessage, handleKeyDown, messagesEndRef, inputRef, selectedModel, Icons }: any) {
  return (
    <>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !streamingContent && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4"
            >
              <Icons.Sparkles />
            </motion.div>
            <h2 className="text-2xl font-bold gradient-text mb-2">Start a Conversation</h2>
            <p className="text-muted-foreground max-w-md">
              Choose a model and send a message to begin chatting with AI. Your conversations are saved automatically.
            </p>
          </div>
        )}

        {messages.map((message: Message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.role === 'user' ? 'message-user text-primary-foreground' : 'message-assistant'
              }`}
            >
              <div className="prose prose-sm max-w-none dark:prose-invert">
                {message.role === 'assistant' ? (
                  <ReactMarkdown
                    components={{
                      code({ className, children, ...props }: any) {
                        const match = /language-(\w+)/.exec(className || '');
                        return match ? (
                          <SyntaxHighlighter style={vscDarkPlus} language={match[1]} PreTag="div" {...props}>
                            {String(children).replace(/\n$/, '')}
                          </SyntaxHighlighter>
                        ) : (
                          <code className={className} {...props}>
                            {children}
                          </code>
                        );
                      }
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                ) : (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                )}
              </div>
            </div>
          </motion.div>
        ))}

        {streamingContent && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
            <div className="max-w-[80%] rounded-2xl px-4 py-3 message-assistant">
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <ReactMarkdown>{streamingContent}</ReactMarkdown>
              </div>
            </div>
          </motion.div>
        )}

        {isStreaming && !streamingContent && (
          <div className="flex justify-start">
            <div className="rounded-2xl px-4 py-3 message-assistant">
              <div className="typing-indicator flex gap-1">
                <span className="w-2 h-2 bg-primary rounded-full" />
                <span className="w-2 h-2 bg-primary rounded-full" />
                <span className="w-2 h-2 bg-primary rounded-full" />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-border glass">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={e => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={selectedModel ? `Message ${selectedModel.name}...` : 'Select a model to start...'}
                disabled={!selectedModel || isStreaming}
                rows={1}
                className="w-full px-4 py-3 rounded-2xl bg-secondary border border-border focus:border-primary outline-none resize-none transition-all disabled:opacity-50"
                style={{ minHeight: '48px', maxHeight: '200px' }}
              />
            </div>
            <button
              onClick={sendMessage}
              disabled={!inputMessage.trim() || !selectedModel || isStreaming}
              className="p-3 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Icons.Send />
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">Press Enter to send, Shift+Enter for new line</p>
        </div>
      </div>
    </>
  );
}

// Admin Panel Component
function AdminPanel({
  adminTab,
  setAdminTab,
  models,
  editingModel,
  modelForm,
  setModelForm,
  saveModel,
  deleteModel,
  editModel,
  cancelEdit,
  users,
  toggleUserStatus,
  changeUserRole,
  adminSettings,
  setAdminSettings,
  saveAdminSettings,
  theme,
  setTheme,
  saveTheme,
  apiKeys,
  newApiKey,
  setNewApiKey,
  saveApiKey,
  analytics,
  Icons
}: any) {
  const tabs = [
    { id: 'models', label: 'AI Models', icon: Icons.Database },
    { id: 'users', label: 'Users', icon: Icons.User },
    { id: 'settings', label: 'Settings', icon: Icons.Settings },
    { id: 'theme', label: 'Theme', icon: Icons.Palette },
    { id: 'apikeys', label: 'API Keys', icon: Icons.Key },
    { id: 'analytics', label: 'Analytics', icon: Icons.BarChart }
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-2xl font-bold gradient-text mb-6 flex items-center gap-2">
          <Icons.Shield />
          Admin Panel
        </h1>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setAdminTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-colors ${
                adminTab === tab.id ? 'bg-primary text-primary-foreground' : 'bg-secondary hover:bg-secondary/80'
              }`}
            >
              <tab.icon />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Models Tab */}
        {adminTab === 'models' && (
          <div className="space-y-6">
            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4">{editingModel ? 'Edit Model' : 'Add New Model'}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Display Name</label>
                  <input
                    type="text"
                    value={modelForm.name}
                    onChange={e => setModelForm({ ...modelForm, name: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                    placeholder="GPT-4 Turbo"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Provider</label>
                  <select
                    value={modelForm.provider}
                    onChange={e => setModelForm({ ...modelForm, provider: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                  >
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Model ID</label>
                  <input
                    type="text"
                    value={modelForm.modelId}
                    onChange={e => setModelForm({ ...modelForm, modelId: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                    placeholder="gpt-4-turbo"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Max Tokens</label>
                  <input
                    type="number"
                    value={modelForm.maxTokens}
                    onChange={e => setModelForm({ ...modelForm, maxTokens: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Temperature</label>
                  <input
                    type="number"
                    step="0.1"
                    value={modelForm.temperature}
                    onChange={e => setModelForm({ ...modelForm, temperature: parseFloat(e.target.value) })}
                    className="w-full px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">System Prompt</label>
                  <textarea
                    value={modelForm.systemPrompt}
                    onChange={e => setModelForm({ ...modelForm, systemPrompt: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none resize-none"
                    rows={3}
                    placeholder="You are a helpful assistant..."
                  />
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={modelForm.isActive}
                      onChange={e => setModelForm({ ...modelForm, isActive: e.target.checked })}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-sm">Active</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={modelForm.isFree}
                      onChange={e => setModelForm({ ...modelForm, isFree: e.target.checked })}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-sm">Free Tier</span>
                  </label>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button
                  onClick={saveModel}
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-medium hover:opacity-90 transition-opacity"
                >
                  {editingModel ? 'Update Model' : 'Add Model'}
                </button>
                {editingModel && (
                  <button onClick={cancelEdit} className="px-6 py-2 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors">
                    Cancel
                  </button>
                )}
              </div>
            </div>

            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4">Configured Models ({models.length})</h2>
              <div className="space-y-3">
                {models.map((model: AIModel) => (
                  <div
                    key={model.id}
                    className="flex items-center justify-between p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${model.isActive ? 'bg-primary' : 'bg-muted-foreground'}`} />
                      <div>
                        <div className="font-medium">{model.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {model.provider} • {model.modelId}
                        </div>
                      </div>
                      {model.isFree && (
                        <span className="px-2 py-1 rounded-full bg-primary/20 text-primary text-xs">Free</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => editModel(model)} className="p-2 hover:bg-primary/20 rounded-lg transition-colors">
                        <Icons.Edit />
                      </button>
                      <button onClick={() => deleteModel(model.id)} className="p-2 hover:bg-destructive/20 rounded-lg transition-colors text-destructive">
                        <Icons.Trash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {adminTab === 'users' && (
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-4">User Management ({users.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3">User</th>
                    <th className="text-left p-3">Role</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Chats</th>
                    <th className="text-left p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u: any) => (
                    <tr key={u.id} className="border-b border-border/50 hover:bg-secondary/30">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                            <Icons.User />
                          </div>
                          <div>
                            <div className="font-medium">{u.name}</div>
                            <div className="text-sm text-muted-foreground">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <select
                          value={u.role}
                          onChange={e => changeUserRole(u.id, e.target.value)}
                          className="px-3 py-1 rounded-lg bg-secondary border border-border text-sm"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="p-3">
                        <span className={`px-3 py-1 rounded-full text-xs ${u.isActive ? 'bg-primary/20 text-primary' : 'bg-destructive/20 text-destructive'}`}>
                          {u.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="p-3">{u._count?.conversations || 0}</td>
                      <td className="p-3">
                        <button
                          onClick={() => toggleUserStatus(u.id, u.isActive)}
                          className={`px-3 py-1 rounded-lg text-sm ${
                            u.isActive ? 'bg-destructive/20 text-destructive hover:bg-destructive/30' : 'bg-primary/20 text-primary hover:bg-primary/30'
                          }`}
                        >
                          {u.isActive ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {adminTab === 'settings' && (
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-4">Site Settings</h2>
            <div className="space-y-4 max-w-xl">
              <div>
                <label className="block text-sm font-medium mb-2">Site Name</label>
                <input
                  type="text"
                  value={adminSettings.siteName || ''}
                  onChange={e => setAdminSettings({ ...adminSettings, siteName: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Site Description</label>
                <input
                  type="text"
                  value={adminSettings.siteDescription || ''}
                  onChange={e => setAdminSettings({ ...adminSettings, siteDescription: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                />
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={adminSettings.enableRegistration === 'true'}
                  onChange={e => setAdminSettings({ ...adminSettings, enableRegistration: String(e.target.checked) })}
                  className="w-4 h-4 rounded"
                />
                <label className="text-sm">Enable User Registration</label>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Max Messages Per Day</label>
                <input
                  type="number"
                  value={adminSettings.maxMessagesPerDay || '100'}
                  onChange={e => setAdminSettings({ ...adminSettings, maxMessagesPerDay: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                />
              </div>
              <button
                onClick={saveAdminSettings}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-medium hover:opacity-90 transition-opacity"
              >
                Save Settings
              </button>
            </div>
          </div>
        )}

        {/* Theme Tab */}
        {adminTab === 'theme' && (
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-4">Theme Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
              <div>
                <label className="block text-sm font-medium mb-2">Primary Color</label>
                <div className="flex gap-2">
                  <input type="color" value={theme.primaryColor} onChange={e => setTheme({ ...theme, primaryColor: e.target.value })} className="w-12 h-10 rounded cursor-pointer" />
                  <input
                    type="text"
                    value={theme.primaryColor}
                    onChange={e => setTheme({ ...theme, primaryColor: e.target.value })}
                    className="flex-1 px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Accent Color</label>
                <div className="flex gap-2">
                  <input type="color" value={theme.accentColor} onChange={e => setTheme({ ...theme, accentColor: e.target.value })} className="w-12 h-10 rounded cursor-pointer" />
                  <input
                    type="text"
                    value={theme.accentColor}
                    onChange={e => setTheme({ ...theme, accentColor: e.target.value })}
                    className="flex-1 px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <button onClick={saveTheme} className="px-6 py-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-medium hover:opacity-90 transition-opacity">
                  Save Theme
                </button>
              </div>
            </div>
          </div>
        )}

        {/* API Keys Tab */}
        {adminTab === 'apikeys' && (
          <div className="space-y-6">
            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                OpenAI Configuration
              </h2>
              <div className="space-y-4 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium mb-2">API Key</label>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={newApiKey.openai}
                      onChange={e => setNewApiKey({ ...newApiKey, openai: e.target.value })}
                      className="flex-1 px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                      placeholder="sk-..."
                    />
                    <button
                      onClick={() => {
                        saveApiKey('openai', newApiKey.openai, newApiKey.openaiBaseUrl);
                        setNewApiKey({ ...newApiKey, openai: '' });
                      }}
                      className="px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                    >
                      Save Key
                    </button>
                  </div>
                  {apiKeys.find((k: any) => k.provider === 'openai')?.key && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Current: {apiKeys.find((k: any) => k.provider === 'openai')?.key}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Base URL
                    <span className="text-muted-foreground font-normal ml-2">(Optional - for custom endpoints)</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newApiKey.openaiBaseUrl}
                      onChange={e => setNewApiKey({ ...newApiKey, openaiBaseUrl: e.target.value })}
                      className="flex-1 px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                      placeholder="https://api.openai.com/v1"
                    />
                    <button
                      onClick={() => {
                        saveApiKey('openai', '', newApiKey.openaiBaseUrl);
                        setNewApiKey({ ...newApiKey, openaiBaseUrl: '' });
                      }}
                      className="px-4 py-2 rounded-xl bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
                    >
                      Save URL
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Default: https://api.openai.com/v1
                    {apiKeys.find((k: any) => k.provider === 'openai')?.baseUrl && (
                      <span className="text-primary ml-2">
                        • Custom: {apiKeys.find((k: any) => k.provider === 'openai')?.baseUrl}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Anthropic Configuration
              </h2>
              <div className="space-y-4 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium mb-2">API Key</label>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={newApiKey.anthropic}
                      onChange={e => setNewApiKey({ ...newApiKey, anthropic: e.target.value })}
                      className="flex-1 px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                      placeholder="sk-ant-..."
                    />
                    <button
                      onClick={() => {
                        saveApiKey('anthropic', newApiKey.anthropic, newApiKey.anthropicBaseUrl);
                        setNewApiKey({ ...newApiKey, anthropic: '' });
                      }}
                      className="px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                    >
                      Save Key
                    </button>
                  </div>
                  {apiKeys.find((k: any) => k.provider === 'anthropic')?.key && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Current: {apiKeys.find((k: any) => k.provider === 'anthropic')?.key}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Base URL
                    <span className="text-muted-foreground font-normal ml-2">(Optional - for custom endpoints)</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newApiKey.anthropicBaseUrl}
                      onChange={e => setNewApiKey({ ...newApiKey, anthropicBaseUrl: e.target.value })}
                      className="flex-1 px-4 py-2 rounded-xl bg-secondary border border-border focus:border-primary outline-none"
                      placeholder="https://api.anthropic.com"
                    />
                    <button
                      onClick={() => {
                        saveApiKey('anthropic', '', newApiKey.anthropicBaseUrl);
                        setNewApiKey({ ...newApiKey, anthropicBaseUrl: '' });
                      }}
                      className="px-4 py-2 rounded-xl bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
                    >
                      Save URL
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Default: https://api.anthropic.com
                    {apiKeys.find((k: any) => k.provider === 'anthropic')?.baseUrl && (
                      <span className="text-primary ml-2">
                        • Custom: {apiKeys.find((k: any) => k.provider === 'anthropic')?.baseUrl}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4">Usage Tips</h2>
              <div className="space-y-3 text-sm text-muted-foreground max-w-2xl">
                <p>
                  <strong className="text-foreground">Custom Base URLs</strong> allow you to use alternative API endpoints such as:
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>OpenAI-compatible APIs (e.g., Azure OpenAI, local LLMs)</li>
                  <li>API proxy servers for rate limiting or caching</li>
                  <li>Self-hosted model endpoints</li>
                  <li>Regional API endpoints for better latency</li>
                </ul>
                <p className="mt-4">
                  <strong className="text-foreground">Note:</strong> Leave base URL empty to use the default official API endpoints.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {adminTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="glass rounded-2xl p-6">
                <div className="text-muted-foreground text-sm mb-1">Total Users</div>
                <div className="text-3xl font-bold gradient-text">{analytics.summary?.totalUsers || 0}</div>
              </div>
              <div className="glass rounded-2xl p-6">
                <div className="text-muted-foreground text-sm mb-1">Conversations</div>
                <div className="text-3xl font-bold gradient-text">{analytics.summary?.totalConversations || 0}</div>
              </div>
              <div className="glass rounded-2xl p-6">
                <div className="text-muted-foreground text-sm mb-1">Messages</div>
                <div className="text-3xl font-bold gradient-text">{analytics.summary?.totalMessages || 0}</div>
              </div>
              <div className="glass rounded-2xl p-6">
                <div className="text-muted-foreground text-sm mb-1">Tokens Used</div>
                <div className="text-3xl font-bold gradient-text">{analytics.summary?.totalTokens || 0}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
