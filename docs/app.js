let tick = 30,
    position = null,
    log = []
controls(select('Scenario', 'Trend|Range|Volatile|Thin') + select('Frame', '1 min|5 min|15 min') + select('Speed', '1×|2×|4×') + play() + button('Export journal', () => download(log)) + button('Rewind 10', () => {
        tick = Math.max(1, tick - 10);
        position = null
    }) +
    input('Budget', 50, 1, 1000) + input('StopDistance', 1, .1, 10, .1) + input('TargetDistance', 2, .1, 20, .1) + select('Side', 'Long|Short') +
    '<label>Thesis<input id="reason" maxlength="120" placeholder="Why here?"></label>' + button('Open', enter) + button('Flatten', () => {
        if (position) closeTrade(price() - position.d * slip(), 'Manual')
    }))
by('Scenario').onchange = () => {
    tick = 30;
    position = null
}
const tape = () => data[idx('Scenario')],
    price = () => tape()[tick - 1].c,
    slip = () => idx('Scenario') === 3 ? .15 : .02

function plan() {
    const d = idx('Side') ? -1 : 1,
        b = num('Budget'),
        s = num('StopDistance'),
        t = num('TargetDistance'),
        p = price() + d * slip()
    return {
        scenario: val('Scenario'),
        d,
        b,
        p,
        n: Math.floor(b / s),
        stop: p - d * s,
        target: p + d * t,
        rr: t / s,
        start: tick,
        why: val('reason').trim()
    }
}

function enter() {
    const p = plan()
    if (position || !p.n || !p.why || tick === 240) throw Error('One position at a time. Supply a thesis, sufficient budget and a remaining bar.')
    position = p
}

function closeTrade(exit, tag) {
    const p = position,
        pnl = (exit - p.p) * p.d * p.n
    log.unshift({
        ...p,
        exit,
        tag,
        end: tick,
        pnl,
        note: ''
    })
    position = null
}

function step() {
    if (tick === 240) return
    const x = tape()[tick++],
        p = position
    if (!p) return
    if (p.d === 1 ? x.l <= p.stop : x.h >= p.stop) closeTrade(p.stop - p.d * slip(), 'Stop')
    else if (p.d === 1 ? x.h >= p.target : x.l <= p.target) closeTrade(p.target, 'Target')
    else if (tick === 240) closeTrade(price() - p.d * slip(), 'End')
}

function candles(rows, p) {
    const w = 850 / rows.length,
        hi = Math.max(...rows.map(x => x.h), p?.target || 0, p?.stop || 0),
        lo = Math.min(...rows.map(x => x.l), p?.stop || Infinity, p?.target || Infinity)
    const y = v => 10 + 210 * (hi - v) / (hi - lo)
    return '<svg viewBox="0 0 900 270">' + rows.map((x, i) => {
        const a = (i + .5) * w,
            c = x.o < x.c ? '#53e0bb' : '#ff8978'
        return `<path stroke="${c}" d="M${a} ${y(x.l)}V${y(x.h)}"/><path stroke="${c}" stroke-width="${w*.65}" d="M${a} ${y(x.o)}V${y(x.c)}"/><path stroke="#577596" stroke-width="${w*.65}" d="M${a} 270v-${40*x.v/Math.max(...rows.map(z=>z.v))}"/>`
    }).join('') + (p ? [p.stop, p.target, p.p] : [lo, hi]).map(v => `<path stroke="#e9bd73" stroke-dasharray="4 6" d="M0 ${y(v)}H850"/><text x="852" y="${y(v)}" fill="white" font-size="12">${f(v)}</text>`).join('') + '</svg>'
}

function render() {
    const a = tape().slice(0, tick),
        x = a.at(-1),
        k = [1, 5, 15][idx('Frame')],
        rows = []
    a.forEach((b, i) => {
        if (i % k === 0) rows.push({
            ...b
        })
        else {
            let r = rows.at(-1);
            r.h = Math.max(r.h, b.h);
            r.l = Math.min(r.l, b.l);
            r.c = b.c;
            r.v += b.v
        }
    })
    const p = position || plan(),
        recent = a.slice(-15),
        vol = Math.sqrt(sum(recent.map(b => (b.c - b.o) ** 2)) / recent.length)
    const change = x.c - recent[0].o
    view('<p>Rewind or a scenario change clears open plans. Completed notes reappear at their exit minute. Export before leaving.</p>' + stats({
            Minute: tick,
            Last: f(x.c),
            'RMS move': f(vol),
            Volume: x.v,
            OI: x.oi,
            Funding: pct(x.funding * 100),
            Structure: Math.abs(change) < vol * 3 ? 'Balance' : change > 0 ? 'Rising' : 'Falling'
        }) +
        panel(val('Scenario') + ' • ' + val('Frame') + ' / volume', candles(rows.slice(-60), position)) +
        panel((position ? 'Active' : 'Preview') + ' • ' + (p.d === 1 ? 'Long' : 'Short'), stats({
            Size: p.n,
            Entry: f(p.p),
            Stop: f(p.stop),
            Target: f(p.target),
            'Reward / risk': f(p.rr),
            'Slip / unit': slip()
        })) +
        panel('Journal • minute annotations', table(['Time', 'Side / size', 'Stop / target', 'Thesis', 'Entry → exit', 'Outcome', 'P&L', 'Budget', 'Review'], log.filter(t => t.scenario === val('Scenario') && t.end <= tick).map((t, i) => [t.start + '–' + t.end, t.d * t.n, f(t.stop) + ' / ' + f(t.target), escapeText(t.why), f(t.p) + ' → ' + f(t.exit), t.tag, f(t.pnl), t.b + (-t.pnl > t.b ? ' breached' : ' respected'), button(t.note ? 'Edit analysis' : 'Add analysis', () => {
            t.note = prompt('Review your decision', t.note) ?? t.note
        }) + escapeText(t.note)]))))
}
render()
