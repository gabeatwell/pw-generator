# PassCraft – Password Generator

A simple, fast password generator built with **SvelteKit**.

I made this because I needed strong passwords quickly… and I’m terrible at inventing them myself.

**Live demo:** [pw-generator-ebon.vercel.app](https://pw-generator-ebon.vercel.app)

---

## Features

- Adjustable password length (4–32 characters)
- Toggle character sets:
  - Uppercase letters
  - Lowercase letters
  - Numbers
  - Special characters (`!@#$%^&*()-_+=~`)
- One-click generate
- Save the generated password as a `.txt` file
- Clean, responsive UI
- SEO-ready (Open Graph + Twitter cards)

---

## Tech Stack

| Layer      | Technology                          |
| ---------- | ----------------------------------- |
| Framework  | SvelteKit (Svelte 5)                |
| Build tool | Vite                                |
| Hosting    | Vercel (`@sveltejs/adapter-vercel`) |
| Styling    | Scoped CSS + custom properties      |

---

## Getting Started

```bash
# Clone the repo
git clone https://github.com/gabeatwell/pw-generator.git
cd pw-generator

# Install dependencies
npm install

# Start the development server
npm run dev
```

### Project Structure

```text
src/
├── lib/
│   ├── PasswordGenerator.svelte   # Main generator component
│   ├── GithubLink.svelte          # GitHub link component
│   └── SEO.svelte                 # Meta tags + Open Graph
├── routes/
│   ├── +layout.svelte
│   └── +page.svelte
├── app.css
└── app.html
```

#### Notes

- Passwords are generated client-side with Math.random().
- No passwords are stored or sent anywhere.
- The “Save Password to File” button downloads a plain-text file named generated_password.txt.

Author: [Gabe Atwell](https://github.com/gabeatwell)
Portfolio: [atwell.dev](https://atwell.dev/)
