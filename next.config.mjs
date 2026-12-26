// next.config.mjs

import { execSync } from 'node:child_process';
import createMDX from '@next/mdx';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { withContentCollections } from '@content-collections/next';

function resolveCommitHash() {
    if (process.env.NEXT_PUBLIC_GIT_COMMIT_SHA) {
        return process.env.NEXT_PUBLIC_GIT_COMMIT_SHA;
    }
    if (process.env.VERCEL_GIT_COMMIT_SHA) {
        return process.env.VERCEL_GIT_COMMIT_SHA;
    }
    if (process.env.GIT_COMMIT_SHA) {
        return process.env.GIT_COMMIT_SHA;
    }
    try {
        return execSync('git rev-parse HEAD').toString().trim();
    } catch {
        return 'local-dev';
    }
}

function normalizeRepoUrl(url) {
    if (!url) {
        return undefined;
    }
    return url.replace(/\.git$/, '').replace(/\/+$/, '');
}

const repositoryUrl = process.env.NEXT_PUBLIC_GITHUB_REPO_URL ?? process.env.VERCEL_GIT_REPO_URL ?? 'https://github.com/rhymednick/k7rhy.app';

const commitHash = resolveCommitHash();
const shortCommitHash = process.env.NEXT_PUBLIC_GIT_COMMIT_SHORT_SHA ?? (/^[0-9a-f]{7,40}$/i.test(commitHash) ? commitHash.slice(0, 7) : commitHash);

const buildTimestamp = process.env.NEXT_PUBLIC_BUILD_TIMESTAMP ?? new Date().toISOString();
const inferredPublic = process.env.VERCEL || process.env.NETLIFY || process.env.GITHUB_ACTIONS || process.env.CI === 'true' || process.env.CI === '1' ? 'true' : 'false';

const isPublicBuild = process.env.NEXT_PUBLIC_GIT_COMMIT_IS_PUBLIC ?? inferredPublic;

/** @type {import('next').NextConfig} */
export const nextConfig = {
    // Configure `pageExtensions` to include MDX files
    pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx', 'md'],

    // Load the WebAssembly ngspice package from node_modules at runtime rather than bundling its 20 MB module.
    serverExternalPackages: ['eecircuit-engine'],
    // The Voice Lab solver starts this worker by path, so file tracing cannot follow it to the engine.
    outputFileTracingIncludes: {
        '/api/voice-lab': ['./lib/voice-lab/wasm-worker.mjs', './node_modules/eecircuit-engine/package.json', './node_modules/eecircuit-engine/dist/eecircuit-engine.mjs'],
    },

    // Configure the image remote patterns (Next.js 15+ requires remotePatterns instead of domains)
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'cdn.shopify.com',
            },
        ],
    },
    // Add the redirects function
    async redirects() {
        return [
            {
                source: '/DL20W',
                destination: '/docs/dl20w_bnc',
                permanent: true,
            },
            // Legacy Relay voicing URLs (pre-2026-07 restructure) → the /relay/voicings/ tree.
            {
                source: '/relay/:voicing(lipstick|reef|velvet|arc|torch|current|hammer)',
                destination: '/guitars/relay/voicings/:voicing',
                permanent: true,
            },
            {
                source: '/relay/lipstick/compatibility',
                destination: '/guitars/relay/parts',
                permanent: true,
            },
            {
                source: '/relay/:voicing(lipstick|velvet|arc|torch)/wiring',
                destination: '/guitars/relay/wiring?voicing=:voicing',
                permanent: true,
            },
            {
                source: '/relay/voicings/:voicing(lipstick|velvet|arc|torch)/wiring',
                destination: '/guitars/relay/wiring?voicing=:voicing',
                permanent: true,
            },
            // Parts lists are consolidated on the shared parts page.
            {
                source: '/relay/:voicing(lipstick|velvet|arc|torch)/bom',
                destination: '/guitars/relay/parts?voicing=:voicing',
                permanent: true,
            },
            {
                source: '/relay/voicings/:voicing(lipstick|velvet|arc|torch)/bom',
                destination: '/guitars/relay/parts?voicing=:voicing',
                permanent: true,
            },
            {
                source: '/relay/components',
                destination: '/guitars/relay/parts',
                permanent: true,
            },
            // The 20W dummy load page now uses its Shopify handle.
            {
                source: '/shop/ham-radio-kits/dummy-load-20w-bnc',
                destination: '/shop/ham-radio-kits/20w-dummy-load-kit',
                permanent: true,
            },
            {
                source: '/products',
                destination: '/shop',
                permanent: true,
            },
            {
                source: '/products/:path*',
                destination: '/shop/:path*',
                permanent: true,
            },
            {
                source: '/relay',
                destination: '/guitars/relay',
                permanent: true,
            },
            {
                source: '/relay/:path*',
                destination: '/guitars/relay/:path*',
                permanent: true,
            },
            {
                source: '/coupeville',
                destination: '/guitars/coupeville',
                permanent: true,
            },
            {
                source: '/coupeville/:path*',
                destination: '/guitars/coupeville/:path*',
                permanent: true,
            },
            {
                source: '/docs',
                destination: '/ham-radio',
                permanent: true,
            },
            {
                source: '/blog',
                destination: '/community',
                permanent: true,
            },
        ];
    },

    // Optionally, add any other Next.js config below
    env: {
        // Netlify CONTEXT is a build variable, not a Functions runtime variable.
        K7RHY_DEPLOY_CONTEXT: process.env.CONTEXT ?? 'dev',
        NEXT_PUBLIC_GITHUB_REPO_URL: normalizeRepoUrl(repositoryUrl),
        NEXT_PUBLIC_GIT_COMMIT_SHA: commitHash,
        NEXT_PUBLIC_GIT_COMMIT_SHORT_SHA: shortCommitHash,
        NEXT_PUBLIC_BUILD_TIMESTAMP: buildTimestamp,
        NEXT_PUBLIC_GIT_COMMIT_IS_PUBLIC: isPublicBuild,
    },
};

const withMDX = createMDX({
    // Add markdown plugins here, as desired
    options: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeHighlight],
    },
});
export default withContentCollections(withMDX(nextConfig));
