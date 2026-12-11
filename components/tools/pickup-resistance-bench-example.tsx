import Image from 'next/image';

export function PickupResistanceBenchExample() {
    return (
        <figure className="space-y-2">
            <Image src="/tools/pickup-resistance-test-lead/bench-hookup.jpg" alt="White CuNiFe S-Type on a workbench with the test lead plugged into its output jack. Two black wires run to a multimeter, with the black plug in COM and the red plug in V/Ω. The meter is set to Ω." width={1536} height={1024} sizes="(min-width: 960px) 56rem, 100vw" className="h-auto w-full rounded-xl border" />
            <figcaption className="text-sm leading-relaxed text-muted-foreground">
                Plug the silver connector into the guitar’s output jack. On the meter, plug black into <strong className="text-foreground">COM</strong> and red into <strong className="text-foreground">V/Ω</strong>, then select resistance (<strong className="text-foreground">Ω</strong>). The bench illustration shows an example reading of 7.80 kΩ.
            </figcaption>
        </figure>
    );
}
