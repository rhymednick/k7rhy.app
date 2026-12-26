import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import components from '@/components/mdx-components';
import { DocPage } from '@/components/doc/doc-page';
import { RelayBreadcrumbBar } from '@/components/navigation/relay-sidebar';
import { loadRelayVoicingPage, buildRelayVoicingBreadcrumbs, type RelayPageFrontmatter } from '@/lib/relay';
import { relayVoicings } from '@/config/relay-voicings';
import { RelayVoicingOverview } from '@/components/relay/relay-voicing-overview';
import { circuitIds, voiceLabPath } from '@/lib/voice-lab/model';
import { voiceLabEnabled } from '@/lib/voice-lab/preview';

type Props = { params: Promise<{ slug: string }> };

// Only registry voicings are routable.
export const dynamicParams = false;

export function generateStaticParams() {
    return relayVoicings.map((voicing) => ({ slug: voicing.slug }));
}

export async function generateMetadata({ params }: Props) {
    const { slug } = await params;
    try {
        const { frontmatter } = loadRelayVoicingPage(slug, []);
        return {
            title: `${frontmatter.title} | Relay Guitar | K7RHY`,
            description: frontmatter.description,
            openGraph: { title: frontmatter.title, description: frontmatter.description },
        };
    } catch {
        return {};
    }
}

export default async function RelayVoicingPage({ params }: Props) {
    const { slug } = await params;
    let content: string;
    let frontmatter: RelayPageFrontmatter;
    try {
        ({ content, frontmatter } = loadRelayVoicingPage(slug, []));
    } catch {
        notFound();
    }
    const breadcrumbs = buildRelayVoicingBreadcrumbs(slug, [], relayVoicings);
    const voiceLabCircuit = circuitIds.find((id) => id === `relay-${slug}`);
    return (
        <DocPage title={frontmatter!.title} breadcrumbs={<RelayBreadcrumbBar items={breadcrumbs} />}>
            <RelayVoicingOverview voicingSlug={frontmatter!.voicing ?? slug}>
                {voiceLabCircuit && voiceLabEnabled() && (
                    <p className="mb-5 text-sm">
                        <Link className="font-medium underline underline-offset-4" href={`${voiceLabPath}?circuit=${voiceLabCircuit}`}>
                            Simulate {frontmatter!.title} in Guitar Voice Lab
                        </Link>
                    </p>
                )}
                <MDXRemote source={content!} components={components} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
            </RelayVoicingOverview>
        </DocPage>
    );
}
