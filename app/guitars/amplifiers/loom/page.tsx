import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ControlPlate } from './control-plate';
import styles from './loom.module.css';

export const metadata: Metadata = {
    title: 'Loom tube amplifier head | K7RHY Resonance Lab',
    description: 'The K7RHY Loom tube amplifier head adapts the 5E3 Deluxe with a Stock / Clean / Tight Response switch, lead voicing, and Parallel / Cascade switching.',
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
                                <th scope="row">Three-position Response switch</th>
                                <td>The shared preamp stage has a fixed gain circuit. The 5E3 uses no negative feedback from the speaker output.</td>
                                <td>The toggle takes the place of the standby switch. Stock keeps the shared stage at its original gain, Clean lowers it, and Tight adds negative feedback for a firmer response.</td>
                            </tr>
                            <tr>
                                <th scope="row">Lead voicing for Normal</th>
                                <td>Normal and Bright have similar voicings, with extra treble on Bright.</td>
                                <td>The Normal channel is revoiced to pass less bass into the later stages, where excess low end can make overdrive sound loose.</td>
                            </tr>
                            <tr>
                                <th scope="row">Parallel / Cascade switch</th>
                                <td>One first gain stage per channel, arranged in parallel.</td>
                                <td>The Parallel / Cascade toggle replaces Normal 2, the lower-sensitivity Normal input. In Cascade, the signal from Normal 1 passes through both input gain stages in series for more preamp overdrive.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <section className={styles.section} aria-labelledby="controls">
                <h2 id="controls">Controls and inputs</h2>
                <figure className={styles.prototype}>
                    <a href="/images/loom/prototype-control-panel.webp" aria-label="Open full-size photo of the Loom prototype controls">
                        <Image src="/images/loom/prototype-control-panel.webp" alt="Loom prototype control panel with the Stock, Clean, and Tight toggle at left and the Parallel and Cascade toggle at right" width={2048} height={1536} sizes="(max-width: 1064px) calc(100vw - 40px), 1024px" />
                    </a>
                    <figcaption className={styles.caption}>Loom prototype control panel</figcaption>
                </figure>
                <ControlPlate />
                <p>
                    <strong>Parallel.</strong> Plug into Normal 1 or Bright 1 for the full-sensitivity input, or Bright 2 for a lower-sensitivity Bright input. Normal and Bright use separate input stages. Use the volume for the input you chose. The other volume control can still affect the sound.
                </p>
                <p>
                    <strong>Cascade.</strong> Plug into Normal 1 and leave both Bright jacks empty. Use <strong>Normal / Gain</strong> to set how hard the first stage drives the second, then use <strong>Bright Volume</strong> to set how much signal reaches the rest of the amp.
                </p>
                <p>Tone is shared in both modes. The production build uses a 12AX7 in each of its two preamp positions.</p>
            </section>

            <section className={styles.section} aria-labelledby="cabinet">
                <h2 id="cabinet">Cabinet and speaker</h2>
                <div className={styles.cabinet}>
                    <p>The original Deluxe was a combo with a built-in speaker. Loom is an amplifier head with an 8-ohm speaker output for a separate 8-ohm cabinet.</p>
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
                    <Link href="/contact">Contact me about Loom</Link> for inquiries about the head or optional attenuator.
                </p>
            </section>
        </main>
    );
}
