import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import autoprefixer from 'autoprefixer';
import { execSync } from 'child_process';

// Получаем __dirname в ESM
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
    return {
        base: '/static/',
        build: {
            outDir: '../back/data/static/',
            // outDir вне корня проекта: явная очистка на правильном этапе сборки
            // (раньше здесь был самодельный rm -rf в buildStart — гонка с записью бандлов)
            emptyOutDir: true,
        },
        css: {
            preprocessorOptions: {
                scss: {
                    // Добавьте 'color-opacity' в массив
                    silenceDeprecations: ['color-opacity'],
                    // Опционально: можно добавить quietDeps: true, чтобы скрыть предупреждения из всех зависимостей
                    // quietDeps: true,
                },
            },
            postcss: {
                plugins: [
                    autoprefixer({}), // add options if needed
                ],
            },
        },
        plugins: [
            react(),
            {
                name: 'execute-shell-post-build',
                closeBundle() {
                    const nf = '../back/money_app/src/templates/index.html';
                    const rf = '../back/data/static/index.html';
                    console.log('📦 Bundle post-build copy files...');
                    execSync(`rm -rf ${nf}`);
                    execSync(`cp ${rf} ${nf}`);
                    console.log('📦 Bundle post-build completed successfully');
                },
            },
        ],
        resolve: {
            alias: [
                {
                    find: 'src/',
                    replacement: `${path.resolve(__dirname, 'src')}/`,
                },
            ],
            extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.scss'],
        },
        server: {
            port: 3000,
        },
    };
});
