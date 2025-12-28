<script lang="ts">
  import { onMount } from 'svelte';
  import { fade } from 'svelte/transition';
  import type { Message, SendMessageResponse } from '../types';
  import { createConversation, sendMessage } from '../api';
  import EscalationBanner from './EscalationBanner.svelte';
  import MessageList from './MessageList.svelte';
  import MessageInput from './MessageInput.svelte';
  import TypingIndicator from './TypingIndicator.svelte';

  let conversationId: number | null = null;
  let messages: Message[] = [];
  let inputValue = '';
  let isLoading = false;
  let isTyping = false;
  let escalated = false;
  let escalationScore = 0;
  let scrollContainer: HTMLDivElement;
  let showScrollButton = false;

  function scrollToBottom() {
    if (scrollContainer) {
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
    }
  }

  function handleScroll() {
    if (!scrollContainer) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
    showScrollButton = scrollHeight - scrollTop - clientHeight > 100;
  }

  $: if (messages && scrollContainer) {
    setTimeout(() => {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 150;
      
      if (isNearBottom || messages[messages.length - 1]?.sender === 'user') {
        scrollToBottom();
      }
    }, 0);
  }

  onMount(async () => {
    try {
      const { conversationId: id } = await createConversation();
      conversationId = id;
    } catch (error) {
      console.error('Failed to initialize conversation:', error);
    }
  });

  async function handleSend() {
    if (!inputValue.trim() || isLoading || escalated) return;

    const userMessage = inputValue.trim();
    inputValue = '';
    isLoading = true;
    isTyping = true;

    const tempUserMessage: Message = {
      id: Date.now(),
      conversation_id: conversationId || 0,
      sender: 'user',
      text: userMessage,
      created_at: new Date().toISOString(),
    };
    messages = [...messages, tempUserMessage];

    try {
      const response: SendMessageResponse = await sendMessage(conversationId, userMessage);
      
      conversationId = response.conversationId;
      escalated = response.escalated;
      escalationScore = response.escalationScore;

      messages = [...messages, response.message];

      if (escalated) {
        const escalationMessage: Message = {
          id: Date.now() + 1,
          conversation_id: conversationId,
          sender: 'assistant',
          text: 'This conversation has been escalated to a human agent. Please wait for assistance.',
          created_at: new Date().toISOString(),
        };
        messages = [...messages, escalationMessage];
      }
    } catch (error: any) {
      if (error.message?.toLowerCase().includes('escalated')) {
        escalated = true;
      }
      
      messages = messages.slice(0, -1);
      
      const errorMessage: Message = {
        id: Date.now(),
        conversation_id: conversationId || 0,
        sender: 'assistant',
        text: 'Sorry, I encountered an error. Please try again.',
        created_at: new Date().toISOString(),
      };
      messages = [...messages, errorMessage];
    } finally {
      isLoading = false;
      isTyping = false;
    }
  }

  async function startNewChat() {
    try {
      isLoading = true;
      const { conversationId: id } = await createConversation();
      conversationId = id;
      messages = [];
      escalated = false;
      escalationScore = 0;
    } catch (error) {
      console.error('Failed to start new chat:', error);
    } finally {
      isLoading = false;
    }
  }

</script>

<div class="chat-container">
  <div class="chat-header">
    <div class="header-content">
      <div>
        <h1>Spur Support</h1>
        <p class="subtitle">
          {#if escalated}
            <span class="escalated-status">● Escalated to Human</span>
          {:else}
            AI Live Chat Agent
          {/if}
        </p>
      </div>
      <button class="new-chat-btn" on:click={startNewChat} disabled={isLoading}>
        New Chat
      </button>
    </div>
  </div>

  {#if escalated}
    <div class="banner-wrapper">
      <EscalationBanner />
    </div>
  {/if}

  <div class="chat-messages-wrapper" bind:this={scrollContainer} on:scroll={handleScroll}>
    <MessageList {messages} />
    {#if isTyping}
      <TypingIndicator />
    {/if}
  </div>

  {#if showScrollButton}
    <button class="scroll-bottom-btn" on:click={scrollToBottom} transition:fade={{ duration: 200 }}>
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>
    </button>
  {/if}

  <MessageInput
    bind:inputValue
    {escalated}
    {isLoading}
    on:send={handleSend}
  />
</div>

<style>
  .chat-container {
    display: flex;
    flex-direction: column;
    height: 100vh;
    max-width: 800px;
    margin: 0 auto;
    background: var(--bg-primary);
    box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
    position: relative;
  }

  .chat-header {
    padding: 1rem 1.5rem;
    background: var(--accent);
    color: white;
    border-bottom: 1px solid var(--border);
  }

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .chat-header h1 {
    font-size: 1.5rem;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }

  .chat-header .subtitle {
    font-size: 0.875rem;
    opacity: 0.9;
  }

  .escalated-status {
    color: #ff4d4d;
    font-weight: bold;
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.5; }
    100% { opacity: 1; }
  }

  .banner-wrapper {
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .new-chat-btn {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.3);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.875rem;
    transition: all 0.2s;
  }

  .new-chat-btn:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.3);
  }

  .new-chat-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .chat-messages-wrapper {
    flex: 1;
    overflow-y: auto;
    padding: 1rem;
    background: var(--bg-secondary);
    scroll-behavior: smooth;
  }

  .scroll-bottom-btn {
    position: absolute;
    bottom: 80px;
    right: 20px;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--accent);
    color: white;
    border: none;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
    transition: transform 0.2s;
  }

  .scroll-bottom-btn:hover {
    transform: translateY(-2px);
    background: var(--accent-hover, var(--accent));
  }
</style>
