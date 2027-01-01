<script lang="ts">
	import '../app.css';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<main>
	<span class="shape shape-circle" aria-hidden="true"></span>
	<span class="shape shape-bar" aria-hidden="true"></span>
	{@render children()}
</main>

<style>
	main {
		position: relative;
		isolation: isolate;
		width: 100%;
		min-height: 100svh;
		display: grid;
		place-items: center;
		box-sizing: border-box;
		padding: clamp(1.5rem, 4vw, 4rem);
		overflow: hidden;
	}

	.shape {
		position: absolute;
		z-index: -1;
		pointer-events: none;

		&.shape-circle {
			width: clamp(180px, 26vw, 420px);
			aspect-ratio: 1;
			top: clamp(-150px, -7vw, -60px);
			right: clamp(-130px, -6vw, -50px);
			background: var(--accent);
			border-radius: 50%;
		}

		&.shape-bar {
			width: clamp(220px, 34vw, 520px);
			height: clamp(32px, 4vw, 56px);
			bottom: clamp(-10px, 5vh, 90px);
			left: clamp(-90px, -4vw, -30px);
			background: var(--ink);
			transform: rotate(-24deg);
		}
	}
</style>
