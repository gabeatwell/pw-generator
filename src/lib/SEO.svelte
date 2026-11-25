<script>
	import { page } from '$app/state';

	let {
		keywords = '',
		description = '',
		title = 'PassCraft - Password Generator',
		image = '/social-image.png',
		imageAlt = 'PassCraft Password Generator Logo',
		type = 'website'
	} = $props();

	const origin = $derived(page.url.origin);
	const imageUrl = $derived(image.startsWith('http') ? image : `${origin}${image}`);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="keywords" content={keywords} />
	<meta name="author" content="PassCraft" />

	<meta name="robots" content="index, follow" />
	<link rel="canonical" href="http://localhost:5174/" />

	<meta property="og:locale" content="en_US" />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={origin} />
	<meta property="og:site_name" content="PassCraft - Password Generator" />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:alt" content={imageAlt} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:type" content="image/png" />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={imageAlt} />

	<meta name="theme-color" content="#000000" />
	<meta name="msapplication-TileColor" content="#000000" />
</svelte:head>
