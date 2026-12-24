import random
import math
import json
from pathlib import Path


def bars(mode: int) -> list[dict]:
    rng = random.Random(9)
    p, result = 100.0, []
    for i in range(240):
        drift = [0.08, (100 - p) * 0.2, 0, 0][mode]
        if mode in (2, 3) and i in (40, 90, 165):
            p += -2 if i != 90 else 2
        close = p + rng.gauss(drift, [0.2, 0.28, 0.8, 0.35][mode])
        result.append(
            dict(
                o=p,
                c=close,
                h=max(p, close) + rng.random() * 0.2,
                l=min(p, close) - rng.random() * 0.2,
                v=rng.randint(5, 30) * (1 if mode == 3 else 10),
                oi=5000 + rng.randint(-50, 50) + i,
                funding=0.001 * math.sin(i / 50),
            )
        )
        p = close
    return result


def plan(
    price: float,
    direction: int,
    budget: float,
    distance: float,
    target: float,
    slip: float = 0,
) -> dict:
    if (
        min(price, budget, distance, target) <= 0
        or direction not in (-1, 1)
        or slip < 0
        or budget < distance + slip
    ):
        raise ValueError("invalid risk plan")
    return dict(
        size=math.floor((budget + 1e-9) / (distance + slip)),
        stop=price - direction * distance,
        target=price + direction * target,
        ratio=target / distance,
    )


def exit_price(bar: dict, trade: dict, direction: int, slip: float) -> float | None:
    lo, hi = (bar["l"], bar["h"]) if direction == 1 else (bar["h"], bar["l"])
    if direction * (lo - trade["stop"]) <= 0:
        start = bar.get("o", trade["stop"])
        trigger = (
            min(trade["stop"], start) if direction == 1 else max(trade["stop"], start)
        )
        return trigger - direction * slip
    if direction * (hi - trade["target"]) >= 0:
        return trade["target"]
    return None


if __name__ == "__main__":
    Path("docs/sample.js").write_text(
        "const data=" + json.dumps([bars(i) for i in range(4)])
    )
    print(plan(100, 1, 50, 1, 2))
