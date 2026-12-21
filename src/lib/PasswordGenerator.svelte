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

	const poolSize = $derived(
		(includeUppercase ? UPPERCASE.length : 0) +
			(includeLowercase ? LOWERCASE.length : 0) +
			(includeNumbers ? NUMBERS.length : 0) +
			(includeSpecialChars ? SPECIAL.length : 0)
	);

	// live password strength meter
	const strength = $derived.by(() => {
		if (poolSize === 0) return { label: 'No types selected', pct: 0, color: 'var(--danger)' };
		const bits = length * Math.log2(poolSize);
		const pct = Math.max(6, Math.min(100, (bits / 128) * 100));
		if (bits < 40) return { label: 'Weak', pct, color: '#ff4757' };
		if (bits < 60) return { label: 'Fair', pct, color: '#ff9f1c' };
		if (bits < 80) return { label: 'Good', pct, color: '#ffd60a' };
		if (bits < 110) return { label: 'Strong', pct, color: '#7ac74f' };
		return { label: 'Excellent', pct, color: 'var(--green)' };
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
	<img src="/logos/passcraft-serif.svg" alt="passcraft logo" />

	<p class="center tagline">The easiest password generator you'll find!</p>

	<hr />

	<label class="number">
		<h3>Password Length</h3>
		:
		<input type="number" bind:value={length} min="4" max="32" />
	</label>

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

	<button class="gen" onclick={generatePassword}>Generate Password</button>

	{#if error}
		<p class="error" role="alert">{error}</p>
	{/if}

	<!-- <button class="save" onclick={savePasswordToFile}>Save Password to File</button> -->

	<div class="generated">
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
				<div class="fill" style:width={`${strength.pct}%`} style:background={strength.color}></div>
			</div>
		</div>

		<div class="result">
			<h4>Your password is:</h4>
			<p class="center pw" aria-live="polite">{display || '-'}</p>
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

			<button class="save" onclick={savePasswordToFile} disabled={!password}>Save to File</button>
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
		background-color: var(--card);
		border: 3px solid var(--border);
		border-radius: 10px;
		padding: 1.5rem;
		box-shadow: 0 0 10px var(--border);
		width: 100%;
		max-width: 500px;
		box-sizing: border-box;
		font-family: 'Segoe UI', Verdana, Geneva, Tahoma, sans-serif;
		color: var(--fg);

		@media (width <= 768px) {
			margin: 0 0.5rem;
			padding: 1rem;
			box-shadow: 4px 4px 0 var(--border);
			max-width: calc(100vw - 1rem);
		}

		& hr {
			border: none;
			border-top: 2px solid var(--border);
			margin-inline: auto;
			width: 100%;
		}

		& .tagline {
			text-align: center;
			color: var(--fg);
			font-weight: 600;
			letter-spacing: 0.3px;
			margin: 0 0 1rem;
		}

		& .number {
			display: flex;
			align-items: center;
			justify-content: space-evenly;
		}

		& .center {
			text-align: center;
			color: var(--fg);
		}

		& label {
			display: flex;
			align-items: center;
			gap: 0.5rem;
			margin-left: 1.1rem;
			margin-bottom: 0.5rem;
			letter-spacing: 0.5px;
			font-family: Verdana, Geneva, Tahoma, sans-serif;
			font-size: 1rem;

			& em {
				color: var(--fg);
				font-weight: 600;
				font-style: normal;
			}

			& h3 {
				color: var(--fg);
			}

			&:first-child {
				margin-bottom: -0.25rem;
				margin-left: 0;
			}

			&:nth-child(5) {
				margin-bottom: 1rem;
			}
		}
	}

	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		color: #fff;
		border: 3px solid var(--border);
		border-radius: 8px;
		padding: 10px 20px;
		font-size: clamp(0.95rem, 1.2vw, 1.1rem);
		font-weight: 800;
		letter-spacing: 0.5px;
		cursor: pointer;
		text-align: center;
		transition:
			transform 0.12s ease,
			box-shadow 0.12s ease,
			background-color 0.2s ease;
		box-shadow: 3px 3px 0 var(--border);

		&:active:not(:disabled) {
			transform: translate(3px, 3px);
			box-shadow: 0 0 0 var(--border);
		}

		&:disabled {
			opacity: 0.45;
			cursor: not-allowed;
			box-shadow: none;
		}

		& .ico {
			display: block;
		}
	}

	.gen {
		display: block;
		width: 100%;
		margin-top: 1.5rem;
		background-color: var(--green);
		font-size: clamp(1rem, 1.25vw, 1.15rem);

		&:hover:not(:disabled) {
			background-color: #009e90;
		}
	}

	.error {
		background: #fff2f3;
		border: 2px solid var(--danger);
		border-radius: 8px;
		color: var(--danger);
		font-weight: 700;
		padding: 0.5rem 0.75rem;
		margin: 0.75rem 0 0;
	}

	.generated {
		margin-top: 1.5rem;
		border: 2px solid var(--border);
		border-radius: 10px;
		padding: 1rem;
		background: #fafaf2;

		& .strength {
			margin-bottom: 1rem;
		}

		& .strength-head {
			display: flex;
			justify-content: space-between;
			align-items: baseline;
			font-size: 0.8rem;
			font-weight: 800;
			letter-spacing: 1px;
			text-transform: uppercase;
			margin-bottom: 0.4rem;
		}

		& .strength-head .label {
			color: #6b6b6b;
		}

		& .strength-head .value {
			font-weight: 800;
		}

		& .track {
			height: 16px;
			border: 2px solid var(--border);
			border-radius: 999px;
			background: #e9e9df;
			overflow: hidden;
		}

		& .fill {
			height: 100%;
			border-radius: 999px;
			transition:
				width 0.5s cubic-bezier(0.22, 0.9, 0.24, 1),
				background-color 0.3s ease;
		}

		& .result {
			border: 2px solid var(--border);
			border-radius: 8px;
			background: var(--card);
			padding: 0.5rem;
			margin-bottom: 1rem;
		}

		& h4 {
			color: var(--fg);
			letter-spacing: 1px;
			font-size: clamp(0.8rem, 1vw, 0.95rem);
			font-weight: 700;
			text-align: center;
			margin: 0 0 0.25rem;
			text-transform: uppercase;
		}

		& .pw {
			font-family: 'Suez', 'Courier New', monospace;
			font-size: clamp(1rem, 1.6vw, 1.35rem);
			font-weight: bold;
			word-break: break-all;
			overflow-wrap: anywhere;
			line-height: 1.4;
			padding: 0.4rem;
			margin: 0;
			color: var(--fg);
			min-height: 1.5em;
		}

		& .actions {
			display: flex;
			gap: 0.75rem;

			& button {
				flex: 1;
			}
		}
	}

	.copy {
		background-color: var(--blue);

		&:hover:not(:disabled) {
			background-color: #2f40c9;
		}
	}

	.save {
		background-color: var(--fg);
		color: var(--card);

		&:hover:not(:disabled) {
			background-color: #000;
		}
	}

	input {
		&[type='number'] {
			width: fit-content;
			padding: 6px;
			font-size: clamp(1rem, 1vw, 1.3rem);
			font-weight: 700;
			letter-spacing: 1px;
			text-align: center;
			border: 2px solid var(--border);
			border-radius: 8px;
			background: var(--card);
			color: var(--fg);
		}

		&[type='checkbox'] {
			accent-color: var(--green);
			margin-right: 0.5rem;
			width: clamp(1.1rem, 1vw, 1.5rem);
			height: clamp(1.1rem, 1vw, 1.5rem);
			cursor: pointer;
		}
	}

	img {
		width: 100%;
		max-width: 300px;
		height: auto;
		display: block;
		margin: 0 auto 0.75rem auto;

		@media (width <= 768px) {
			max-width: 250px;
		}
	}

	.toast {
		position: fixed;
		bottom: 1.5rem;
		left: 50%;
		margin-left: -8rem;
		width: 16rem;
		background: var(--fg);
		color: var(--card);
		border: 3px solid var(--border);
		border-radius: 10px;
		box-shadow: 4px 4px 0 var(--border);
		padding: 0.75rem 1rem;
		text-align: center;
		font-weight: 800;
		letter-spacing: 0.5px;
		z-index: 50;
	}
</style>
