import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ControlPlate } from './control-plate';
import styles from './loom.module.css';

export const metadata: Metadata = {
    title: 'Loom tube amplifier head | K7RHY Resonance Lab',
    description: 'The K7RHY Loom tube amplifier head adapts the 5E3 Deluxe with a six-position Response switch, lead voicing, and switchable cascade.',
};

export default function LoomPage() {
    return (
        <main className={styles.loom}>
            <header className={styles.intro}>
                <h1>K7RHY Loom</h1>
                <p className={styles.subtitle}>5E3-inspired tube amplifier head · Coming soon</p>
            </header>

            <section className={styles.section} aria-labelledby="5e3-deluxe">
                <h2 id="5e3-deluxe">The 5E3 Deluxe</h2>
                <p>The 5E3 is the circuit in the late-1950s Fender Deluxe, a small tube combo with a single speaker. Its clean sound is warm, and it starts to distort as you turn it up or pick harder. As the amp breaks up, it softens the loudest peaks. That mix of distortion and compression makes it possible to move between clean and overdriven sounds using the guitar’s volume or the force of your picking.</p>
                <p>The Deluxe also lets a lot of low end through. That can make it sound full at lower settings, but bass notes can get loose when the amp is driven. Loom uses the 5E3 as its starting point and adds ways to control when and how it breaks up.</p>
            </section>

            <section className={styles.section} aria-labelledby="upgrades">
                <h2 id="upgrades">Upgrades from the 5E3</h2>
                <div className={styles.comparison}>
                    <table>
                        <thead>
                            <tr>
                                <th scope="col">Upgrade</th>
                                <th scope="col">5E3 Deluxe</th>
                                <th scope="col">Loom</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <th scope="row">Six-position Response switch</th>
                                <td>The shared preamp stage has a fixed gain circuit. The 5E3 uses no negative feedback from the speaker output.</td>
                                <td>Fits in the chassis’s standby switch position. Stock retains the shared stage’s original gain. Clean lowers that gain and sends a smaller signal to the later stages. Edge, Tight, Firm, and Max add progressively more negative feedback to the Clean setting.</td>
                            </tr>
                            <tr>
                                <th scope="row">Lead voicing for Normal</th>
                                <td>Normal and Bright have similar voicings, with extra treble on Bright.</td>
                                <td>The Normal channel is revoiced to pass less bass into the later stages, where excess low end can make overdrive sound loose.</td>
                            </tr>
                            <tr>
                                <th scope="row">Switchable cascade</th>
                                <td>One first gain stage per channel, arranged in parallel.</td>
                                <td>The Parallel / Cascade toggle replaces Normal 2, the lower-sensitivity Normal input. In Cascade, the signal from Normal 1 passes through both input gain stages in series for more preamp overdrive.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <section className={styles.section} aria-labelledby="controls">
                <h2 id="controls">Controls and inputs</h2>
                <p>Compared with Stock, Clean reduces gain in the shared preamp stage. At the same volume settings, less signal reaches the later stages, so they take more input to break up. Both positions keep negative feedback off. The other four settings send a small part of the signal from the speaker output back to the shared stage to reduce gain and distortion further.</p>
                <ControlPlate />
                <p>
                    <strong>Parallel.</strong> Normal and Bright use separate input stages that feed a shared preamp stage. The volume controls interact, so turning the unused channel’s volume knob can still change the sound.
                </p>
                <p>
                    <strong>Cascade.</strong> Plug into Normal 1. Use <strong>Normal / gain</strong> to set how hard the first stage drives the second. Use <strong>Bright volume</strong> to set the level feeding the rest of the amp.
                </p>
            </section>

            <section className={styles.section} aria-labelledby="cabinet">
                <h2 id="cabinet">Cabinet and speaker</h2>
                <div className={styles.cabinet}>
                    <p>The original Deluxe was a combo with a built-in speaker. Loom is an amplifier head that connects to a separate speaker cabinet of matching impedance.</p>
                    <figure className={styles.head}>
                        <Image src="/images/loom/head-concept.webp" alt="Concept illustration of a standalone Loom amplifier head" width={1280} height={853} sizes="(max-width: 767px) 100vw, 480px" />
                        <figcaption>Amplifier head concept</figcaption>
                    </figure>
                </div>
            </section>

            <section className={styles.section} aria-labelledby="attenuator">
                <h2 id="attenuator">Optional speaker attenuator</h2>
                <p>Turning up a tube amp can bring out its natural overdrive and compression, but it also makes the speaker louder. The optional attenuator is a separate box that goes between the amp and speaker cabinet. It reduces the power that reaches the speaker, so you can keep the amp turned up and lower the volume in the room. That can help when practicing at home or recording in a small room.</p>
                <p>The box is intended for an 8-ohm amplifier output and an 8-ohm speaker cabinet. The cabinet still needs to be connected. The speaker and the room will respond differently at lower volume.</p>
            </section>

            <section className={styles.section} aria-labelledby="availability">
                <h2 id="availability">Availability</h2>
                <p>
                    The first Loom build is in preparation. <Link href="/contact">Contact us about Loom</Link> for inquiries about the head or optional attenuator.
                </p>
            </section>
        </main>
    );
}
