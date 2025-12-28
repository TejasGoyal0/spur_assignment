<script>
  import { slide } from 'svelte/transition';
</script>

<div class="escalation-banner" transition:slide>
  <div class="banner-content">
    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
    <div class="banner-text">
      <strong>CONVERSATION ESCALATED</strong>
      <p>A human agent has been notified. They will join shortly.</p>
    </div>
  </div>
</div>

<style>
  .escalation-banner {
    background: #ff0000;
    color: white;
    padding: 1rem;
    border-bottom: 4px solid rgba(0, 0, 0, 0.2);
    z-index: 1000;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    font-weight: bold;
  }

  .banner-content {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    max-width: 800px;
    margin: 0 auto;
  }

  .icon {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    margin-top: 2px;
  }

  .banner-text {
    flex: 1;
  }

  .banner-text strong {
    display: block;
    margin-bottom: 0.25rem;
    font-size: 1rem;
  }

  .banner-text p {
    font-size: 0.875rem;
    opacity: 0.95;
    margin: 0;
  }
</style>
