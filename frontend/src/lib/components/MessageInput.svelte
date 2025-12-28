<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let inputValue = '';
  export let escalated = false;
  export let isLoading = false;

  const dispatch = createEventDispatcher();

  function handleSend() {
    if (inputValue.trim() && !isLoading && !escalated) {
      dispatch('send');
    }
  }

  function handleKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }
</script>

<div class="message-input-container">
  <div class="input-wrapper">
    <textarea
      bind:value={inputValue}
      on:keydown={handleKeyPress}
      placeholder={escalated ? "Conversation escalated. Please wait for a human agent." : "Type your message..."}
      disabled={escalated || isLoading}
      rows="1"
      class="message-input"
    />
    <button
      on:click={handleSend}
      disabled={!inputValue.trim() || isLoading || escalated}
      class="send-button"
      aria-label="Send message"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="22" y1="2" x2="11" y2="13"></line>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
      </svg>
    </button>
  </div>
</div>

<style>
  .message-input-container {
    padding: 1rem;
    background: var(--bg-primary);
    border-top: 1px solid var(--border);
  }

  .input-wrapper {
    display: flex;
    gap: 0.5rem;
    align-items: flex-end;
    max-width: 100%;
  }

  .message-input {
    flex: 1;
    padding: 0.75rem 1rem;
    border: 1px solid var(--border);
    border-radius: 1.5rem;
    font-family: inherit;
    font-size: 0.9375rem;
    resize: none;
    outline: none;
    transition: border-color 0.2s;
    min-height: 44px;
    max-height: 120px;
  }

  .message-input:focus {
    border-color: var(--accent);
  }

  .message-input:disabled {
    background: var(--bg-tertiary);
    cursor: not-allowed;
    opacity: 0.6;
  }

  .send-button {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: var(--accent);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: background 0.2s, transform 0.1s;
  }

  .send-button:hover:not(:disabled) {
    background: var(--accent-hover);
  }

  .send-button:active:not(:disabled) {
    transform: scale(0.95);
  }

  .send-button svg {
    width: 20px;
    height: 20px;
  }

  .send-button:disabled {
    background: var(--bg-tertiary);
    color: var(--text-secondary);
  }
</style>
