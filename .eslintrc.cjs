/** @type { import("eslint").Linter.Config } */
module.exports = {
	root: true,
	extends: ['eslint:recommended', 'plugin:svelte/recommended', 'prettier'],
	parserOptions: {
		sourceType: 'module',
		ecmaVersion: 2020,
		extraFileExtensions: ['.svelte']
	},
	env: {
		browser: true,
		es2017: true,
		node: true
	},
	overrides: [
		{
			files: ['**/*.ts', '**/*.d.ts'],
			parser: '@typescript-eslint/parser',
			parserOptions: { sourceType: 'module', ecmaVersion: 2022 },
			rules: {
				'no-unused-vars': 'off',
				'no-undef': 'off'
			}
		},
		{
			files: ['*.svelte'],
			parserOptions: { parser: '@typescript-eslint/parser' },
			globals: {
				$state: 'readonly',
				$derived: 'readonly',
				$effect: 'readonly',
				$props: 'readonly',
				$bindable: 'readonly',
				$inspect: 'readonly',
				$host: 'readonly'
			}
		}
	]
};
