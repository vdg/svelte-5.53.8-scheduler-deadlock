<script>
  /**
   * Svelte 5.53.8 scheduling regression — minimal reproduction.
   *
   * Bug: a store getter that lazily writes $state on first read deadlocks
   * the scheduler when that getter is read in a template binding during flush.
   *
   * Root cause: #17805 "simplify scheduling logic" changed batch flushing
   * so that a $state mutation during the commit phase stalls the scheduler.
   *
   * Works in:  svelte 5.53.7
   * Broken in: svelte 5.53.8, 5.53.9
   *
   * Fix: don't write $state inside a getter — use nullish coalescing instead:
   *   get panelWidth () { return panelWidth ?? DEFAULT_WIDTH }
   */

  import store from './store.svelte.js'

  let counter = $state(0)
</script>

<h2>Svelte 5.53.8 scheduling regression</h2>

<p>
  <button onclick={() => store.open('doc-abc')} disabled={store.active}>Open panel</button>
  <button onclick={() => store.close()} disabled={!store.active}>Close panel</button>
  <button onclick={() => counter++}>Counter: {counter}</button>
</p>

<p>active: <code>{store.active}</code></p>

<!--
  The style:width binding reads store.panelWidth.
  On first read, the getter writes $state (lazy init) — this deadlocks
  the 5.53.8 scheduler when it happens during the template flush.
-->
<div
  class="panel"
  class:is-active={store.active}
  style:width={store.active && store.panelWidth ? `${store.panelWidth}px` : null}
>
  {#if store.active}
    <p>Panel is open (width: {store.panelWidth}px)</p>
  {:else}
    <p>Panel is closed</p>
  {/if}
</div>

<p>Click "Open panel" then try the Counter button. If the counter stops updating, the scheduler is deadlocked.</p>

<style>
  .panel {
    border: 2px solid #ccc;
    padding: 1rem;
    min-height: 80px;
    transition: border-color 0.2s;
  }
  .panel.is-active { border-color: #3b82f6; }
  code { background: #f3f4f6; padding: 0 4px; border-radius: 3px; }
</style>
