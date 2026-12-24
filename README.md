# TradeReplay

Decision journal & market replay. Practice planning and grading trades using only information available at the decision point.

[Open in browser](https://ardi-trading.github.io/trade-replay/) · [Portfolio](https://ardi-trading.github.io/quant-portfolio/)

![Desktop demonstration](preview.png)

## Desk case study

Practice planning and grading trades using only information available at the decision point. A desk can use the following exercise to challenge assumptions before committing capital.

Declare a risk budget and thesis. Advance until exit and compare actual loss with planned risk.

Synthetic minute bars aggregate only through the cursor. Sizing can include modeled stop slippage. Stops take priority on ambiguous bars. Entry and stop slippage are adverse. Targets fill at limit. Rewind resets the active simulation. Annotations and journal entries stay in the browser session.

## Extended experiment

Thin and volatile paths include discontinuous opens. A stop through a gap uses the worse of open and trigger plus adverse slippage. This can breach the budget even with conservative sizing. There is no intrabar queue simulation. Export includes only journal rows visible at the current cursor.

## What to look for

The order ticket defaults to including modeled exit slippage. Divide the budget by stop distance plus adverse exit slippage and round down. Compare distance-only sizing. The journal checks the plan at entry separately from realized losses. Reward divided by risk uses trigger distances before exit slippage. Rewind clears the active trade. Export journal includes only visible attempts.

## Architecture and verification

Run from the repository root with Python 3.11 or newer. No installation beyond Python is needed.

```sh
python engine.py
python -m unittest -v
```

The reference engine uses the standard library. The engine writes deterministic synthetic inputs or scenario results into docs/sample.js. The demo loads this local file without network requests.
The browser controller in docs/app.js handles the experiment and docs/ui.js supplies the controls. Open docs/index.html or serve docs with python -m http.server 8000 -d docs.

4 Python tests passed locally. The regression checks cover short sizing, ambiguous candles and invalid risk. These checks cover defined scenarios only.


## Provenance

AI-assisted development. All simulations are hypothetical and use original synthetic fixtures. No investment advice. No external libraries, fonts, analytics or bundled third-party assets. Python is a separate runtime under the PSF License. No license is granted for original code.
