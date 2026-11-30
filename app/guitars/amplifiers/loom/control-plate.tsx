'use client';

import { useState } from 'react';
import styles from './loom.module.css';

const responses = [
    { name: 'Stock', description: 'Uses the original 5E3 gain setting in the shared stage, with feedback off. The lead voicing and channel switch still apply.' },
    { name: 'Clean', description: 'Switches out the shared stage’s cathode bypass capacitor to lower its gain. This drives the later stages less hard at the same volume settings. Feedback stays off.' },
    { name: 'Edge', description: 'Keeps the lower-gain setting and adds the first step of negative feedback. It is the mildest change from Clean.' },
    { name: 'Tight', description: 'Adds a step of feedback over Edge. The intended result is less breakup at the same knob settings.' },
    { name: 'Firm', description: 'Adds more feedback than Tight, for a more controlled response as the amp is driven.' },
    { name: 'Max', description: 'Applies the most negative feedback. Start here if you want the greatest reduction in gain from the Response switch.' },
];

const firstDetent = -75;
const detentSpacing = 30;

export function ControlPlate() {
    const [selected, setSelected] = useState(0);
    const response = responses[selected];

    return (
        <figure className={styles.controlFigure}>
            <p className={styles.plateHint} id="loom-plate-help">
                Select a Response position to read what changes.
            </p>
            <p className={styles.plateScrollHint}>Scroll across the plate to see the other controls.</p>
            {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Focus lets keyboard users scroll the full plate. */}
            <div className={styles.plateViewport} role="region" aria-label="Loom control plate" aria-describedby="loom-plate-help" tabIndex={0}>
                <div className={styles.plate}>
                    <div className={styles.responseDial} role="group" aria-label="Response settings">
                        <div className={styles.responseKnob} aria-hidden="true" style={{ transform: `rotate(${firstDetent + selected * detentSpacing}deg)` }}>
                            <span />
                        </div>
                        {responses.map(({ name }, index) => {
                            const angle = firstDetent + index * detentSpacing;
                            const radians = (angle * Math.PI) / 180;
                            return (
                                <div key={name}>
                                    <span aria-hidden="true" className={styles.detentMark} style={{ transform: `translateX(-50%) rotate(${angle}deg)` }} />
                                    <button
                                        type="button"
                                        className={styles.detentLabel}
                                        aria-pressed={selected === index}
                                        onClick={() => setSelected(index)}
                                        style={{
                                            left: 119 + 91 * Math.sin(radians),
                                            top: 120 - 91 * Math.cos(radians),
                                        }}
                                    >
                                        {name}
                                    </button>
                                </div>
                            );
                        })}
                        <span className={styles.responseName}>Response</span>
                    </div>
                    <div className={styles.control} aria-label="Fuse">
                        <span className={styles.fuse} aria-hidden="true" />
                        <span>Fuse</span>
                    </div>
                    <div className={styles.control} aria-label="Power">
                        <span className={styles.toggle} aria-hidden="true">
                            <span />
                        </span>
                        <span>Power</span>
                    </div>
                    <div className={styles.control} aria-label="Pilot light">
                        <span className={styles.pilot} aria-hidden="true" />
                        <span>Pilot</span>
                    </div>
                    <div className={styles.control}>
                        <span className={styles.knob} aria-hidden="true" />
                        <span>Tone</span>
                    </div>
                    <div className={styles.control}>
                        <span className={styles.knob} aria-hidden="true" />
                        <span>
                            Bright
                            <br />
                            volume
                        </span>
                    </div>
                    <div className={styles.control}>
                        <span className={styles.knob} aria-hidden="true" />
                        <span>
                            Normal
                            <br />/ gain
                        </span>
                    </div>
                    <div className={styles.inputs}>
                        <div>
                            <span>Bright 2</span>
                            <span className={styles.jack} aria-hidden="true" />
                        </div>
                        <div>
                            <span>Parallel / Cascade</span>
                            <span className={styles.toggle} aria-hidden="true">
                                <span />
                            </span>
                        </div>
                        <div>
                            <span className={styles.jack} aria-hidden="true" />
                            <span>Bright 1</span>
                        </div>
                        <div>
                            <span className={styles.jack} aria-hidden="true" />
                            <span>Normal 1</span>
                        </div>
                    </div>
                </div>
            </div>
            <div className={styles.responseReadout} aria-live="polite" aria-atomic="true">
                <strong>{response.name}</strong>
                <p>{response.description}</p>
            </div>
            <figcaption className={styles.caption}>Control plate concept</figcaption>
        </figure>
    );
}
