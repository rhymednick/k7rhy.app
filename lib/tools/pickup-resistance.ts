export function estimatePickupResistance(jackKohms: number, loadKohms: number) {
    if (!Number.isFinite(jackKohms) || !Number.isFinite(loadKohms) || jackKohms <= 0 || loadKohms <= jackKohms) {
        return null;
    }

    const loadingFraction = jackKohms / loadKohms;
    const estimatedKohms = jackKohms / (1 - loadingFraction);
    const differenceKohms = estimatedKohms * loadingFraction;
    if (!Number.isFinite(estimatedKohms)) return null;

    return { estimatedKohms, differenceKohms, underestimatedPercent: loadingFraction * 100 };
}

export function combinePickupResistances(readings: readonly number[]) {
    if (readings.length < 1 || readings.length > 3 || readings.some((reading) => !Number.isFinite(reading) || reading <= 0)) return null;

    const series = readings.reduce((sum, reading) => sum + reading, 0);
    if (!Number.isFinite(series)) return null;

    const lowest = Math.min(...readings);
    const parallel = lowest / readings.reduce((sum, reading) => sum + lowest / reading, 0);
    return { series, parallel };
}

export function estimateHumbuckerSplit(full: number, kept: number, shunt?: number) {
    if (!Number.isFinite(full) || !Number.isFinite(kept) || kept <= 0 || full <= kept) return null;
    const bypassed = full - kept;
    const shuntedCoil = shunt === undefined ? null : combinePickupResistances([bypassed, shunt]);
    return { split: kept, partial: shuntedCoil ? kept + shuntedCoil.parallel : null };
}
