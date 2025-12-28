<script lang="ts">
  import type { Message } from '../types';
  import MessageBubble from './MessageBubble.svelte';

  export let messages: Message[] = [];
</script>

<div class="messages-list">
  {#if messages.length === 0}
    <div class="empty-state">
      <p>Start a conversation by sending a message below.</p>
    </div>
  {:else}
    {#each messages as message (message.id)}
      <MessageBubble {message} />
    {/each}
  {/if}
</div>

<style>
  .messages-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-height: 100%;
  }

  .empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--text-secondary);
    font-style: italic;
  }
</style>
