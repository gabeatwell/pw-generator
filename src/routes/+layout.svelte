<script lang="ts">
	import '../app.css';
</script>

<main>
	<slot />
</main>

<style>
	:global(body) {
		background: var(--bg);
		color: var(--fg);
	}

	main {
		display: grid;
		place-items: center;
		height: 100vh;
		padding: 1rem;
		box-sizing: border-box;
	}
</style>
