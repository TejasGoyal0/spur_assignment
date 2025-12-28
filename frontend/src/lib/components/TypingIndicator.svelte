<div class="typing-indicator">
  <div class="typing-dots">
    <span></span>
    <span></span>
    <span></span>
  </div>
</div>

<style>
  .typing-indicator {
    display: flex;
    align-items: center;
    padding: 0.5rem 0;
  }

  .typing-dots {
    display: flex;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    background: var(--bg-primary);
    border: 1px solid var(--border);
    border-radius: 1rem;
    border-bottom-left-radius: 0.25rem;
  }

  .typing-dots span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--text-secondary);
    animation: typing 1.4s infinite;
  }

  .typing-dots span:nth-child(2) {
    animation-delay: 0.2s;
  }

  .typing-dots span:nth-child(3) {
    animation-delay: 0.4s;
  }

  @keyframes typing {
    0%, 60%, 100% {
      transform: translateY(0);
      opacity: 0.7;
    }
    30% {
      transform: translateY(-10px);
      opacity: 1;
    }
  }
</style>
