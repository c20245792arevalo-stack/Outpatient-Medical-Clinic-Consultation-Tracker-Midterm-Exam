import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { route as routeFn } from 'ziggy-js';
import { initializeTheme } from './hooks/use-appearance';

declare global {
    const route: typeof routeFn;
}

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

const pageModules = import.meta.glob('./pages/**/*.{tsx,jsx}', { eager: false });

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => {
        const normalizedName = name.replace(/\\/g, '/').replace(/^\.\/pages\//, '').replace(/^\/+/, '').toLowerCase();

        const exactPage = pageModules[`./pages/${name}.tsx`] ?? pageModules[`./pages/${name}.jsx`];
        if (exactPage) return exactPage();

        const matchingPage = Object.entries(pageModules).find(([path]) =>
            path
                .replace(/^\.\/pages\//, '')
                .replace(/\.(tsx|jsx)$/i, '')
                .toLowerCase() === normalizedName
        )?.[1];

        if (!matchingPage) {
            throw new Error(`Inertia page not found: ${name}`);
        }

        return matchingPage();
    },
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
