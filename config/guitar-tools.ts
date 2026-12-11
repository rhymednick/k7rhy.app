import { shopCategories } from '@/lib/shop/categories';

export const guitarToolsPath = '/guitars/tools';
export const guitarToolsTitle = shopCategories['tools-test-equipment'].title;
export const guitarToolsDescription = 'Bench tools for measuring and troubleshooting guitar electronics, with guides that explain what the readings mean.';

const leadPath = `${guitarToolsPath}/pickup-resistance-test-lead`;

export const pickupResistanceLead = {
    handle: 'guitar-pickup-resistance-test-lead',
    path: leadPath,
    guide: `${leadPath}/guide`,
    title: 'Guitar Pickup Resistance Test Lead',
    summary: 'Sanity-check passive pickup wiring at the output jack. Compare switch positions, series and parallel combinations, and coil splits.',
    prelaunchStatus: 'In development',
    renders: [
        {
            url: '/tools/pickup-resistance-test-lead/preproduction-detail.jpg',
            alt: 'Preproduction render showing the knurled guitar plug and the red and black sleeved banana plugs in detail',
            width: 1600,
            height: 819,
        },
    ],
};

export const guitarTools = [pickupResistanceLead];
