<script lang="ts">
	import { fly, scale } from 'svelte/transition';

	const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
	const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
	const NUMBERS = '0123456789';
	const SPECIAL = '!@#$%^&*()-_+=~';

	let password = $state('');
	let display = $state('');
	let length = $state(10);
	let includeUppercase = $state(true);
	let includeLowercase = $state(true);
	let includeNumbers = $state(true);
	let includeSpecialChars = $state(true);
	let copied = $state(false);
	let error = $state('');

	let raf = 0;
	let copyTimer: ReturnType<typeof setTimeout>;

	const reducedMotion =
		typeof window !== 'undefined' &&
		window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

	const selectedCount = $derived(
		(includeUppercase ? 1 : 0) +
			(includeLowercase ? 1 : 0) +
			(includeNumbers ? 1 : 0) +
			(includeSpecialChars ? 1 : 0)
	);

	// live password strength meter
	const strength = $derived.by(() => {
		const pct = (selectedCount / 4) * 100;
		switch (selectedCount) {
			case 0:
				return { label: 'No types selected', pct: 0, color: 'var(--support)' };
			case 1:
				return { label: 'Weak', pct, color: 'var(--accent)' };
			case 2:
				return { label: 'Fair', pct, color: 'var(--fair)' };
			case 3:
				return { label: 'Good', pct, color: 'var(--good)' };
			default:
				return { label: 'Excellent', pct, color: 'var(--ink)' };
		}
	});

	// scramble reveal
	function scramble(target: string) {
		if (raf) cancelAnimationFrame(raf);
		if (reducedMotion) {
			display = target;
			return;
		}
		const all = UPPERCASE + LOWERCASE + NUMBERS + SPECIAL;
		const duration = 700;
		const start = performance.now();
		const tick = (now: number) => {
			const progress = Math.min((now - start) / duration, 1);
			const revealed = Math.floor(progress * target.length);
			let out = '';
			for (let i = 0; i < target.length; i++) {
				out += i < revealed ? target[i] : all[(Math.random() * all.length) | 0];
			}
			display = out;
			if (progress < 1) raf = requestAnimationFrame(tick);
			else {
				display = target;
				raf = 0;
			}
		};
		raf = requestAnimationFrame(tick);
	}

	const generatePassword = () => {
		let chars = '';
		if (includeUppercase) chars += UPPERCASE;
		if (includeLowercase) chars += LOWERCASE;
		if (includeNumbers) chars += NUMBERS;
		if (includeSpecialChars) chars += SPECIAL;

		if (!chars) {
			error = 'Select at least one character type to generate a password.';
			password = '';
			display = '';
			return;
		}
		error = '';

		let generated = '';
		for (let i = 0; i < length; i++) {
			generated += chars[(Math.random() * chars.length) | 0];
		}
		password = generated;
		scramble(generated);
	};

	// copy to clipboard
	async function copyPassword() {
		if (!password) return;
		try {
			await navigator.clipboard.writeText(password);
			copied = true;
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => (copied = false), 1600);
		} catch {
			error = 'Could not access the clipboard. Select the password and copy manually.';
		}
	}

	const savePasswordToFile = () => {
		if (!password) return;
		const fileContent = `Generated Password: ${password}`;
		const blob = new Blob([fileContent], { type: 'text/plain' });
		const url = window.URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'generated_password.txt';
		document.body.appendChild(a);
		a.click();
		window.URL.revokeObjectURL(url);
		document.body.removeChild(a);
	};
</script>

<div class="wrapper">
	<div class="masthead" aria-hidden="true">
		<span class="masthead-index">01</span>
		<span class="masthead-title">Password Generator</span>
		<span class="masthead-mark"></span>
	</div>

	<div class="panel">
		<img src="/logos/passcraft-serif.svg" alt="passcraft logo" />

		<p class="tagline">The easiest password generator you'll find!</p>

		<hr />

		<label class="length">
			<span class="field-head">
				<span class="idx">A</span>
				<span>Password Length</span>
			</span>
			<input type="number" bind:value={length} min="4" max="32" />
		</label>

		<fieldset class="charset">
			<legend>
				<span class="idx">B</span>
				<span>Character Set</span>
			</legend>

			<label>
				<input type="checkbox" bind:checked={includeUppercase} />
				<em>Uppercase Letters</em>
			</label>

			<label>
				<input type="checkbox" bind:checked={includeLowercase} />
				<em>Lowercase Letters</em>
			</label>

			<label>
				<input type="checkbox" bind:checked={includeNumbers} />
				<em>Numbers</em>
			</label>

			<label>
				<input type="checkbox" bind:checked={includeSpecialChars} />
				<em>Special Characters</em>
			</label>
		</fieldset>

		<button class="gen" onclick={generatePassword}>Generate Password</button>

		{#if error}
			<p class="error" role="alert">{error}</p>
		{/if}

		<div class="generated">
			<span class="stamp" aria-hidden="true">Output</span>

			<div
				class="strength"
				role="meter"
				aria-label="Password Strength"
				aria-valuemin="0"
				aria-valuemax="100"
				aria-valuenow={Math.round(strength.pct)}
			>
				<div class="strength-head">
					<span class="label">Strength</span>
					<span class="value" style:color={strength.color}>{strength.label}</span>
				</div>
				<div class="track">
					<div
						class="fill"
						style:width={`${strength.pct}%`}
						style:background={strength.color}
					></div>
				</div>
			</div>

			<div class="result">
				<h4>Your password is:</h4>
				<p class="pw" aria-live="polite">{display || '-'}</p>
			</div>

			<div class="actions">
				<button class="copy" onclick={copyPassword} disabled={!password}>
					{#if copied}
						<svg
							class="ico"
							transition:scale={{ start: 0.4, duration: 180 }}
							viewBox="0 0 24 24"
							width="18"
							height="18"
							fill="none"
							stroke="currentColor"
							stroke-width="2.5"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M20 6 9 17l-5-5" />
						</svg>
						<span>Copied!</span>
					{:else}
						<svg
							class="ico"
							viewBox="0 0 24 24"
							width="18"
							height="18"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<rect x="9" y="9" width="11" height="11" rx="2" />
							<path d="M5 15V5a2 2 0 0 1 2-2h10" />
						</svg>
						<span>Copy</span>
					{/if}
				</button>

				<button class="save" onclick={savePasswordToFile} disabled={!password}>
					Save to File
				</button>
			</div>
		</div>
	</div>
</div>

{#if copied}
	<div class="toast" transition:fly={{ y: 24, duration: 250 }} role="status">
		Copied to clipboard
	</div>
{/if}

<style>
	.wrapper {
		width: 100%;
		max-width: 520px;
		box-sizing: border-box;
		background: var(--card);
		border: 3px solid var(--ink);
		color: var(--ink);
		font-family: var(--grotesk);
	}

	/* masthead: black bar + red index + red/black stripe */
	.masthead {
		display: flex;
		align-items: stretch;
		background: var(--ink);
		color: var(--paper-2);
		border-bottom: 3px solid var(--ink);
		font-family: var(--mono);
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}

	.masthead-index {
		display: grid;
		place-items: center;
		padding: 0.55rem 0.8rem;
		background: var(--accent);
		border-right: 3px solid var(--ink);
	}

	.masthead-title {
		flex: 1;
		min-width: 0;
		padding: 0.55rem 0.8rem;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		font-size: 0.9rem;
		font-weight: 600;
	}

	.masthead-mark {
		width: clamp(2.5rem, 20%, 5.5rem);
		border-left: 3px solid var(--ink);
		background: repeating-linear-gradient(-45deg, var(--accent) 0 8px, var(--ink) 8px 16px);
	}

	.panel {
		padding: clamp(1rem, 4vw, 1.75rem);

		& img {
			display: block;
			width: 100%;
			max-width: 280px;
			height: auto;
			margin: 0 auto 0.75rem;
			filter: brightness(0); /* flattens the logo to ink */
			@media (width <= 768px) {
				max-width: 230px;
			}
		}
	}

	.tagline {
		margin: 0 0 1.1rem;
		text-align: center;
		text-wrap: balance;
		font-family: var(--mono);
		font-size: 0.76rem;
		font-weight: 700;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink);
	}

	hr {
		border: none;
		border-top: 3px solid var(--ink);
		width: 100%;
		margin: 0 0 1.15rem;
	}

	.length {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1.15rem;
	}

	.field-head,
	.charset legend {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		font-family: var(--mono);
		font-size: 1rem;
		font-weight: 700;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--ink);
	}

	.idx {
		display: inline-grid;
		place-items: center;
		min-width: 1.4rem;
		padding: 0.12rem 0.3rem;
		background: var(--ink);
		color: var(--paper-2);
		font-family: var(--mono);
		font-size: 0.68rem;
		letter-spacing: 0;
		line-height: 1.2;
	}

	input[type='number'] {
		width: 5.5rem;
		padding: 0.35rem 0.5rem;
		border: 3px solid var(--ink);
		border-radius: 0;
		background: var(--paper);
		color: var(--ink);
		font-family: var(--mono);
		font-size: 1.35rem;
		font-weight: 700;
		text-align: center;
	}

	.charset {
		margin: 0 0 1.25rem;
		padding: 0;
		border: 0;
		min-width: 0;

		& em {
			font-style: normal;
		}

		& legend {
			margin-bottom: 0.6rem;
		}

		& label {
			display: flex;
			align-items: center;
			gap: 0.65rem;
			padding: 0.55rem 0.1rem;
			border-bottom: 2px solid var(--ink);
			font-family: var(--grotesk);
			font-size: 0.92rem;
			font-weight: 700;
			letter-spacing: 0.08em;
			text-transform: uppercase;
			cursor: pointer;

			&:last-child {
				border-bottom: 3px solid var(--ink);
			}

			&:hover em {
				color: var(--support);
			}
		}
	}

	input[type='checkbox'] {
		appearance: none;
		flex: none;
		width: 1.2rem;
		height: 1.2rem;
		margin: 0;
		border: 3px solid var(--ink);
		border-radius: 0;
		background: var(--paper-2);
		cursor: pointer;
	}

	input[type='checkbox']:checked {
		background: var(--accent);
	}

	input[type='number']:focus-visible,
	input[type='checkbox']:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 2px;
	}

	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 0.8rem 1.1rem;
		border: 3px solid var(--ink);
		border-radius: 0;
		background: var(--paper-2);
		color: var(--ink);
		font-family: var(--grotesk);
		font-size: 0.82rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			background-color 0.12s linear,
			color 0.12s linear;

		&:focus-visible {
			outline: 3px solid var(--accent);
			outline-offset: 3px;
		}

		&:disabled {
			opacity: 0.4;
			cursor: not-allowed;
		}
	}

	.gen {
		display: flex;
		width: 100%;
		background: var(--accent);
		color: var(--paper-2);

		&:hover:not(:disabled) {
			background: var(--ink);
		}

		&:active:not(:disabled) {
			background: var(--support);
		}
	}

	.error {
		margin: 0.85rem 0 0;
		padding: 0.6rem 0.75rem;
		border: 2px solid var(--support);
		border-left-width: 6px;
		background: var(--paper-2);
		color: var(--support);
		font-family: var(--mono);
		font-size: 1rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		line-height: 1.45;
		text-transform: uppercase;
	}

	.generated {
		position: relative;
		margin-top: 1.8rem;
		padding: 1.35rem 1rem 1rem;
		border: 3px solid var(--ink);
		background: var(--paper);
	}

	.stamp {
		position: absolute;
		top: -0.85rem;
		right: 1rem;
		padding: 0.18rem 0.55rem;
		border: 2px solid var(--ink);
		background: var(--accent);
		color: var(--paper-2);
		font-family: var(--mono);
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.22em;
		text-transform: uppercase;
	}

	.strength {
		margin-bottom: 1.1rem;
	}

	.strength-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin-bottom: 0.45rem;
		font-family: var(--mono);
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.14em;
		text-transform: uppercase;

		& .label {
			color: var(--ink);
		}

		& .value {
			font-weight: 700;
		}
	}

	.track {
		height: 14px;
		border: 2px solid var(--ink);
		border-radius: 0;
		background: var(--paper-2);
		overflow: hidden;
	}

	.fill {
		height: 100%;
		transition:
			width 0.35s steps(8, end),
			background-color 0.2s linear;
	}

	.result {
		margin-bottom: 1rem;
		padding: 0.6rem 0.5rem 0.7rem;
		border: 2px solid var(--ink);
		background: var(--paper-2);

		& h4 {
			margin: 0 0 0.3rem;
			font-family: var(--mono);
			font-size: 0.8rem;
			font-weight: 700;
			letter-spacing: 0.18em;
			text-align: center;
			text-transform: uppercase;
			color: var(--ink);
		}
	}

	.pw {
		margin: 0;
		padding: 0.3rem 0.25rem;
		min-height: 1.5em;
		font-family: var(--display);
		font-size: clamp(1.15rem, 3.6vw, 1.55rem);
		font-weight: 400;
		letter-spacing: 0.04em;
		line-height: 1.35;
		word-break: break-all;
		overflow-wrap: anywhere;
		text-align: center;
		color: var(--ink);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;

		& button {
			flex: 1 1 8rem;
			padding: 0.7rem 0.75rem;
			font-size: 0.74rem;
		}
	}

	.copy {
		background: var(--ink);
		color: var(--paper-2);

		&:hover:not(:disabled) {
			background: var(--accent);
		}
	}

	.copy:active:not(:disabled),
	.save:active:not(:disabled) {
		background: var(--support);
		color: var(--paper-2);
	}

	.save {
		background: var(--paper-2);
		color: var(--ink);

		&:hover:not(:disabled) {
			background: var(--ink);
			color: var(--paper-2);
		}
	}

	.ico {
		display: block;
		flex: none;
	}

	.toast {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 1.25rem;
		z-index: 50;
		width: fit-content;
		max-width: calc(100vw - 2rem);
		margin-inline: auto;
		padding: 0.65rem 1rem;
		border: 3px solid var(--accent);
		background: var(--ink);
		color: var(--paper-2);
		font-family: var(--mono);
		font-size: 0.74rem;
		font-weight: 700;
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	@media (width <= 480px) {
		.panel {
			padding: 1rem;
		}

		.masthead {
			font-size: 0.62rem;
			letter-spacing: 0.12em;
		}

		.masthead-mark {
			width: 2.25rem;
		}

		.actions {
			flex-direction: column;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		button,
		.fill {
			transition: none;
		}
	}
</style>
