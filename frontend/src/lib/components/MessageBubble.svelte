<script lang="ts">
  import type { Message } from '../types';

  export let message: Message;

  $: isUser = message.sender === 'user';
  $: isAssistant = message.sender === 'assistant';
  $: isHuman = message.sender === 'human';
</script>

<div class="message-bubble" class:user={isUser} class:assistant={isAssistant} class:human={isHuman}>
  <div class="message-content">
    <div class="message-text">{message.text}</div>
    <div class="message-time">
      {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    </div>
  </div>
</div>

<style>
  .message-bubble {
    display: flex;
    max-width: 70%;
    animation: slideIn 0.3s ease-out;
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .message-bubble.user {
    align-self: flex-end;
    margin-left: auto;
  }

  .message-bubble.assistant,
  .message-bubble.human {
    align-self: flex-start;
  }

  .message-content {
    padding: 0.75rem 1rem;
    border-radius: 1rem;
    word-wrap: break-word;
  }

  .user .message-content {
    background: var(--accent);
    color: white;
    border-bottom-right-radius: 0.25rem;
  }

  .assistant .message-content {
    background: var(--bg-primary);
    color: var(--text-primary);
    border: 1px solid var(--border);
    border-bottom-left-radius: 0.25rem;
  }

  .human .message-content {
    background: var(--warning);
    color: var(--text-primary);
    border-bottom-left-radius: 0.25rem;
  }

  .message-text {
    margin-bottom: 0.25rem;
    line-height: 1.5;
  }

  .message-time {
    font-size: 0.75rem;
    opacity: 0.7;
    text-align: right;
  }

  .assistant .message-time,
  .human .message-time {
    text-align: left;
  }
</style>
