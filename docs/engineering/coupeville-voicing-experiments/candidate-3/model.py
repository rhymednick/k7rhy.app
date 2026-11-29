"""Coupled-coil AC model. Run with Python 3 to regenerate the response chart."""
from itertools import product
from math import log10, pi
from pathlib import Path

MODES = ("Full", "Parallel LC", "Series LC")
COLORS = ("#243446", "#007e78", "#b64617")


def transfer(f, mode, coupling=.2, cable_pf=470, dcr=100, source_ratio=1):
    s = 2j * pi * f
    self_l = 4.5 / (2 * (1 + coupling))
    coil = 3900 + s * self_l
    mutual = s * self_l * coupling
    # Each coil provides half the nominal unloaded series EMF.
    emf = (1 + source_ratio) / 2
    impedance = 2 * (coil + mutual)
    if mode != "Full":
        choke, cap = dcr + s * .1, 1 / (s * 100e-9)
        shunt = choke + cap if mode == "Series LC" else 1 / (1/choke + 1/cap)
        # Eliminate the loop current in the shunted winding.
        emf -= .5 * source_ratio * (coil + mutual) / (coil + shunt)
        impedance -= (coil + mutual)**2 / (coil + shunt)
    # Terminal capacitance includes 100 pF assumed pickup self capacitance.
    load_y = (1/500000 + 1/1000000 + s*(100+cable_pf)*1e-12
              + 1/(500000 + 1/(s*22e-9)))
    return emf / (1 + impedance*load_y)


def response(f, mode, *params):
    return 20 * log10(abs(transfer(f, mode, *params)))


def delta(f, mode, *params):
    return response(f, mode, *params) - response(f, "Full", *params)


if __name__ == "__main__":
    freqs = [80*(100**(i/1000)) for i in range(1001)]
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="630" viewBox="0 0 1000 630"><rect width="100%" height="100%" fill="white"/><g font-family="Helvetica,Arial,sans-serif" fill="#243446">']


    def label(x, y, words, size=16, color="#243446"):
        svg.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}">{words}</text>')


    def x(f):
        return 85 + 875 * log10(f/80)/2


    label(30, 40, "Candidate 3   |   One humbucker, three switch positions", 27)
    for idx, mode in enumerate(MODES):
        label(100+idx*245, 78, mode, 20, COLORS[idx])
    for panel, top in enumerate([125, 382]):
        label(30, top-12, ["Output in dB relative to unloaded series EMF", "Difference from Full at each frequency (dB)"][panel], 17)
        def y(db):
            return top + (12-db)*200/32
        for db in range(-20, 13, 4):
            svg.append(f'<path d="M85 {y(db)}h875" stroke="#d8dee3"/>')
            label(42, y(db)+5, str(db), 14)
        for f in [100,200,500,1000,2000,5000,8000]:
            svg.append(f'<path d="M{x(f)} {top}v200" stroke="#e3e8ec"/>')
            label(x(f)-10, top+220, str(f), 14)
        for mode, color in zip(MODES,COLORS):
            points = " ".join(f"{x(f):.2f},{y((delta if panel else response)(f,mode)):.2f}" for f in freqs)
            svg.append(f'<polyline points="{points}" fill="none" stroke="{color}" stroke-width="3"/>')
    label(420, 625, "Frequency (Hz, log scale)")
    Path(__file__).with_name("response.svg").write_text("".join(svg)+'</g></svg>')
    for f in [100,400,800,1500,1592,2000,3000,5000]:
        print(f, [round(delta(f,m),1) for m in MODES[1:]])
    for m in MODES[1:]:
        print(m, "peak/trough relative to Full", *[op((delta(f,m), round(f)) for f in freqs) for op in (max,min)])
        for f in (100,1592,3000):
            values = [delta(f,m,*p) for p in product((.1,.35),(300,700),(50,300),(.8,1.2))]
            print(f, round(min(values),1), round(max(values),1))
