import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import jsconfigPaths from 'vite-jsconfig-paths';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const resolvePath = str => path.resolve(__dirname, str);

const STATIC_OUT_DIR = '../back/data/static';
const DJANGO_TEMPLATE = '../back/money_app/src/templates/index.html';

export default defineConfig(({ mode }) => {
    const PORT = 3000;
    const isProduction = mode === 'production';

    return {
        // 👇 Важно: все ассеты будут отдаваться Django по /static/
        base: '/static/',

        server: {
            open: true,
            port: PORT,
            host: true,
            strictPort: false,
        },
        preview: {
            open: true,
            host: true,
            port: PORT,
        },
        define: {
            global: 'globalThis',
            ...(isProduction && {
                'process.env.NODE_ENV': JSON.stringify('production'),
            }),
        },
        resolve: {
            alias: {
                '@': resolvePath('src'),
            },
            extensions: ['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],
        },
        css: {
            preprocessorOptions: {
                scss: {
                    charset: false,
                    quietDeps: true,
                    silenceDeprecations: ['import', 'legacy-js-api'],
                },
                less: { charset: false },
            },
            charset: false,
            postcss: {
                plugins: [
                    {
                        postcssPlugin: 'internal:charset-removal',
                        AtRule: {
                            charset: atRule => {
                                if (atRule.name === 'charset') atRule.remove();
                            },
                        },
                    },
                ],
            },
        },
        build: {
            target: 'es2020',

            // 👇 Сборка прямо в Django static
            outDir: STATIC_OUT_DIR,
            // Vite не чистит папки вне root по умолчанию — форсируем
            emptyOutDir: true,

            chunkSizeWarningLimit: 1600,
            sourcemap: !isProduction,
            cssCodeSplit: true,
            assetsInlineLimit: 4096,

            rolldownOptions: {
                input: {
                    main: resolvePath('index.html'),
                },
                output: {
                    codeSplitting: {
                        groups: [
                            {
                                name: 'react',
                                test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
                            },
                            {
                                name: 'router',
                                test: /[\\/]node_modules[\\/]react-router(-dom)?[\\/]/,
                            },
                        ],
                    },
                },
            },
        },
        plugins: [
            react(),
            jsconfigPaths(),
            {
                name: 'copy-index-to-django-templates',
                apply: 'build',
                closeBundle() {
                    const src = resolvePath(path.join(STATIC_OUT_DIR, 'index.html'));
                    const dst = resolvePath(DJANGO_TEMPLATE);

                    if (!fs.existsSync(src)) {
                        console.warn(`⚠️  index.html не найден: ${src}`);
                        return;
                    }

                    fs.mkdirSync(path.dirname(dst), { recursive: true });
                    fs.copyFileSync(src, dst);
                    console.log(`✅ index.html 📦 скопирован → ${dst}`);
                },
            },
        ],
        optimizeDeps: {
            include: ['react', 'react-dom'],
        },
    };
});
