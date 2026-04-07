export const DEPENDENCY_WHITELIST: Record<string, string[]> = {
  core: [
    'react',
    'react-dom',
    'next',
    'typescript',
    '@types/react',
    '@types/react-dom',
    '@types/node',
  ],
  styling: [
    'tailwindcss',
    '@tailwindcss/postcss',
    'postcss',
    'autoprefixer',
    'clsx',
    'tailwind-merge',
    'class-variance-authority',
    '@tailwindcss/typography',
    '@tailwindcss/container-queries',
  ],
  ui: [
    'lucide-react',
    '@phosphor-icons/react',
    '@heroicons/react',
    '@iconoir/react',
    '@radix-ui/react-icons',
    '@radix-ui/react-slot',
    '@radix-ui/react-dialog',
    '@radix-ui/react-dropdown-menu',
    '@radix-ui/react-popover',
    '@radix-ui/react-select',
    '@radix-ui/react-tabs',
    '@radix-ui/react-toast',
    '@radix-ui/react-tooltip',
    '@radix-ui/react-accordion',
    '@radix-ui/react-avatar',
    '@radix-ui/react-checkbox',
    '@radix-ui/react-label',
    '@radix-ui/react-switch',
    '@radix-ui/react-separator',
    '@radix-ui/react-scroll-area',
    '@radix-ui/react-progress',
    '@radix-ui/react-slider',
    '@radix-ui/react-navigation-menu',
    '@radix-ui/react-hover-card',
    '@radix-ui/react-collapsible',
    '@radix-ui/react-toggle',
    '@radix-ui/react-toggle-group',
    '@radix-ui/react-aspect-ratio',
    '@radix-ui/react-context-menu',
    '@radix-ui/react-menubar',
    '@radix-ui/react-radio-group',
    '@radix-ui/react-toolbar',
    'sonner',
    'cmdk',
    'react-icons',
    'embla-carousel-react',
    'embla-carousel-autoplay',
    'vaul',
    'input-otp',
    'react-day-picker',
    'react-resizable-panels',
    'next-themes',
    '@radix-ui/colors',
    '@heroui/react',
    '@heroui/theme',
    '@heroui/system',
    '@heroui/button',
    '@heroui/input',
    '@heroui/modal',
    '@heroui/navbar',
    '@heroui/card',
    '@heroui/checkbox',
    '@heroui/radio',
    '@heroui/select',
    '@heroui/switch',
    '@heroui/tabs',
    '@heroui/tooltip',
    '@heroui/popover',
    '@heroui/dropdown',
    '@heroui/avatar',
    '@heroui/badge',
    '@heroui/chip',
    '@heroui/divider',
    '@heroui/link',
    '@heroui/pagination',
    '@heroui/progress',
    '@heroui/skeleton',
    '@heroui/snippet',
    '@heroui/spinner',
    '@heroui/table',
    '@heroui/user',
    '@heroui/accordion',
    '@heroui/autocomplete',
    '@heroui/breadcrumbs',
    '@heroui/calendar',
    '@heroui/date-input',
    '@heroui/date-picker',
    '@heroui/drawer',
    '@heroui/image',
    '@heroui/listbox',
    '@heroui/menu',
    '@heroui/scroll-shadow',
    '@heroui/slider',
    '@heroui/spacer',
    '@heroui/textarea',
    '@heroui/toggle',
    '@nextui-org/react',
    '@nextui-org/theme',
    '@chakra-ui/react',
    '@chakra-ui/next-js',
    '@chakra-ui/icons',
    '@emotion/react',
    '@emotion/styled',
    '@mui/material',
    '@mui/icons-material',
    '@mui/lab',
    '@mui/system',
    '@mui/x-data-grid',
    '@mui/x-date-pickers',
    '@mantine/core',
    '@mantine/hooks',
    '@mantine/form',
    '@mantine/dates',
    '@mantine/notifications',
    '@mantine/modals',
    '@mantine/carousel',
    '@mantine/charts',
    '@mantine/code-highlight',
    '@mantine/dropzone',
    '@mantine/nprogress',
    '@mantine/spotlight',
    '@mantine/tiptap',
    'antd',
    '@ant-design/icons',
    '@ant-design/cssinjs',
    'flowbite',
    'flowbite-react',
    'daisyui',
    '@tremor/react',
    'react-aria',
    'react-stately',
    '@react-spectrum/provider',
    '@react-spectrum/theme-default',
    '@react-spectrum/button',
    '@react-spectrum/textfield',
    '@react-spectrum/dialog',
    'primereact',
    'primeicons',
    '@shadcn/ui',
    'react-hot-toast',
    'react-tooltip',
    'react-modal',
    '@types/react-modal',
    'react-select',
    'react-dropzone',
    'react-beautiful-dnd',
    '@types/react-beautiful-dnd',
    '@hello-pangea/dnd',
    'react-virtuoso',
    'react-window',
    '@types/react-window',
    'react-data-grid',
    'ag-grid-react',
    'ag-grid-community',
    'swiper',
    'keen-slider',
    'splide',
    '@splidejs/react-splide',
    'react-responsive',
    'react-use',
    'usehooks-ts',
    '@uidotdev/usehooks',
    'react-intersection-observer',
    'react-countup',
    'react-type-animation',
    'typed.js',
    'react-fast-marquee',
    'react-parallax-tilt',
    'tilt.js',
    'react-rough-notation',
    'react-wrap-balancer',
    '@vercel/analytics',
    '@vercel/speed-insights',
  ],
  animation: [
    'framer-motion',
    'motion',
    '@react-three/fiber',
    '@react-three/drei',
    '@react-three/postprocessing',
    'three',
    '@types/three',
    '@splinetool/react-spline',
    '@splinetool/runtime',
    'lottie-react',
    'gsap',
    '@gsap/react',
    'vanta',
    '@theatre/core',
    '@theatre/r3f',
  ],
  microinteraction: [
    '@use-gesture/react',
    '@react-spring/web',
    '@react-spring/core',
    '@react-spring/three',
    '@formkit/auto-animate',
    'howler',
    '@types/howler',
  ],
  video: [
    'hls.js',
  ],
  accessibility: [
    'focus-trap-react',
    '@headlessui/react',
    'react-aria',
    'react-aria-components',
    '@react-aria/focus',
    '@react-aria/utils',
  ],
  data: [
    'date-fns',
    'zod',
    'zustand',
    'jotai',
    'xstate',
    '@xstate/react',
    'swr',
    '@tanstack/react-query',
    '@tanstack/react-table',
    '@tanstack/react-virtual',
    'recharts',
    'chart.js',
    'react-chartjs-2',
    'd3',
    '@types/d3',
    'nivo',
    '@nivo/core',
    '@nivo/bar',
    '@nivo/line',
    '@nivo/pie',
  ],
  forms: [
    'react-hook-form',
    '@hookform/resolvers',
  ],
  backend: [
    'prisma',
    '@prisma/client',
    'drizzle-orm',
    'drizzle-kit',
    'better-sqlite3',
    '@libsql/client',
  ],
  auth: [
    'next-auth',
    '@auth/core',
    '@auth/prisma-adapter',
    '@auth/drizzle-adapter',
    'bcryptjs',
    '@types/bcryptjs',
  ],
  payments: [
    'stripe',
    '@stripe/stripe-js',
    '@stripe/react-stripe-js',
  ],
  utilities: [
    'nanoid',
    'uuid',
    '@types/uuid',
    'lodash',
    'axios',
    'sharp',
    'uploadthing',
    '@uploadthing/react',
    'nuqs',
  ],
  markdown: [
    'react-markdown',
    'remark-gfm',
    'rehype-highlight',
    'highlight.js',
    '@mdx-js/react',
    '@mdx-js/loader',
    'shiki',
    '@shikijs/rehype',
  ],
}

export const ALL_ALLOWED_DEPS = Object.values(DEPENDENCY_WHITELIST).flat()

export function isAllowedDependency(dep: string): boolean {
  return ALL_ALLOWED_DEPS.some(
    (allowed) => dep === allowed || dep.startsWith(allowed + '/')
  )
}

export const EXECUTION_CONSTRAINTS = `## CONSTRAINTS (enforced — violations cause errors)

### TypeScript Rules
- ALL files must be TypeScript (.ts, .tsx) except config files
- No \`any\` types — use proper typing or \`unknown\` with type guards
- All components must use \`export default\` or named exports
- All imports must reference files that exist in the generated output
- No circular imports

### Import Safety Rules
- Never import from paths that don't exist
- Never use relative imports that go above the project root
- All component imports must match actual file paths exactly
- Check that every import you write has a corresponding file or package

### Dependency Rules
- Only use packages from the approved list (provided in context)
- If a package is not in the approved list, use a built-in alternative or implement it yourself
- Never import packages that aren't in package.json
- The dependency manifest from Phase 3 agents specifies EXACTLY which packages to install — use those

### File Generation Rules
- Generate complete, working files — no placeholders, no TODOs, no "add your code here"
- Every component must be self-contained and renderable
- CSS/Tailwind classes must be real — do not invent custom utility classes
- All event handlers must be properly typed
- Images use placeholder URLs from picsum.photos or placehold.co — use SPECIFIC seed URLs like https://picsum.photos/seed/hero/1200/800 for consistent images

### Structural Rules
- package.json must include ALL dependencies used in code
- next.config must be .js or .mjs (NEVER .ts)
- tailwind.config must reference correct content paths
- app/layout.tsx must import globals.css
- app/page.tsx must exist as the entry point`

export function formatWhitelistForPrompt(): string {
  return `### Approved Dependencies
Only use packages from this list. Any package not listed here will cause an error.
${Object.entries(DEPENDENCY_WHITELIST)
  .map(
    ([category, deps]) =>
      `**${category}**: ${deps.map((d) => `\`${d}\``).join(', ')}`
  )
  .join('\n')}`
}
