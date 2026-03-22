# Oracle price feed demo

A small demo that reads **AUD/USD** from [Chainlink Data Feeds](https://docs.chain.link/data-feeds) on **BNB Smart Chain testnet**. It includes:

- **`RealPrice`** — a Solidity wrapper around `AggregatorV3Interface` that exposes `getLatestPrice()` with basic sanity checks (non-stale round, positive price).
- **`index.js`** — a Node script using [ethers v6](https://docs.ethers.org/) to call either your deployed `RealPrice` contract or the Chainlink feed directly.

## Repository layout

| Path | Purpose |
|------|--------|
| `contracts/RealPrice.sol` | Wrapper contract storing the feed address and reading `latestRoundData()`. |
| `contracts/AggregatorV3Interface.sol` | Standard Chainlink aggregator interface. |
| `contracts/scenario.json` | Remix-style deployment / scenario metadata (optional reference). |
| `artifacts/` | Compiled contract artifacts (ABI, etc.). |
| `index.js` | Fetches and prints the price over JSON-RPC. |

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ (recommended)
- Network access to the RPC endpoint used in `index.js` (public BNB testnet RPC)

## Install

```bash
npm install
```

## Configuration

Edit `index.js` if your deployment or network differs:

1. **`provider`** — JSON-RPC URL (default: `https://bsc-testnet.bnbchain.org`).
2. **`REAL_PRICE_ADDRESS`** — Your deployed `RealPrice` contract on that network.
3. **`PRICE_FEED_ADDRESS`** — The **Chainlink aggregator proxy** for the pair you want (e.g. AUD/USD on BNB testnet). This must **not** be the same as `REAL_PRICE_ADDRESS`.

Prices are returned with **8 decimals**; the script divides by `1e8` for a human-readable number.

## Run

```bash
npm start
```

By default the script calls `getLatestPrice()` on `RealPrice` and logs `AUD/USD (via RealPrice): …`.

To call the Chainlink feed **directly** (bypassing `RealPrice`), comment out the `getPriceFromRealPrice()` line and uncomment `getPriceFromFeed()`.

## Contract behavior (`RealPrice`)

- Constructor sets the internal feed to a fixed aggregator address (override via `setPriceFeedAddress` if needed).
- `getLatestPrice()` uses `latestRoundData()` and requires `answeredInRound >= roundId` and `price > 0`.

## Troubleshooting

- **`BAD_DATA` / decode errors when calling `latestRoundData()`**  
  You are likely calling the **wrapper** (`RealPrice`) instead of the **Chainlink feed** contract. Use the feed address from [Chainlink data feeds documentation](https://docs.chain.link/data-feeds) for `PRICE_FEED_ADDRESS`, or only use `getPriceFromRealPrice()` for your own contract.

- **No contract at `PRICE_FEED_ADDRESS`**  
  Wrong network, wrong address, or RPC pointing at a different chain.

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` / `npm run dev` | Run `index.js`. |
| `npm test` | Run Node’s built-in test runner (`node --test`). |

## License

ISC (see `package.json`).
