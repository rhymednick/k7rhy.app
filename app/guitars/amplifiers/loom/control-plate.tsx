'use client';

import { useState } from 'react';
import styles from './loom.module.css';

const responses = [
    { name: 'Stock', description: 'Keeps the shared stage at its original 5E3 gain, with feedback off. Try it for earlier breakup and a looser feel.' },
    { name: 'Clean', description: 'Lowers gain in the shared preamp stage. At the same knob settings, less signal reaches the later stages, so they take more input to break up.' },
    { name: 'Tight', description: 'Adds negative feedback to the Clean setting for a firmer feel and more controlled low end.' },
];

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
                    <div className={styles.responseSwitch} role="group" aria-label="Response settings">
                        <span className={`${styles.toggle} ${styles.responseLever}`} data-position={response.name} aria-hidden="true">
                            <span />
                        </span>
                        <div className={styles.responseOptions}>
                            {responses.map(({ name }, index) => (
                                <button key={name} type="button" className={styles.responseOption} aria-pressed={selected === index} onClick={() => setSelected(index)}>
                                    {name}
                                </button>
                            ))}
                        </div>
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
