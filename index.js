const { ethers } = require("ethers");

const provider = new ethers.JsonRpcProvider("https://bsc-testnet.bnbchain.org");

/** Your deployed RealPrice contract — use getLatestPrice() here */
const REAL_PRICE_ADDRESS = "0xc1cAD878a07c4Fcf6f6784a16FA076e1D2D2d8B2";

/**
 * Chainlink AggregatorV3 proxy (AUD/USD on BNB testnet).
 * MUST be the oracle feed address from docs.chain.link — NOT your RealPrice address.
 * Calling latestRoundData() on RealPrice causes: BAD_DATA / value="0x"
 */
const PRICE_FEED_ADDRESS = "0x298619601ebCd58d0b526963Deb2365B485Edc74";

const realPriceAbi = ["function getLatestPrice() view returns (int256)"];
const priceFeedAbi = ["function latestRoundData() view returns (uint80,int256,uint256,uint256,uint80)"];

async function getPriceFromRealPrice() {
  const contract = new ethers.Contract(REAL_PRICE_ADDRESS, realPriceAbi, provider);
  const priceRaw = await contract.getLatestPrice();
  const price = Number(priceRaw) / 1e8;
  console.log("AUD/USD (via RealPrice):", price);
}

async function getPriceFromFeed() {
  if (PRICE_FEED_ADDRESS.toLowerCase() === REAL_PRICE_ADDRESS.toLowerCase()) {
    throw new Error(
      "PRICE_FEED_ADDRESS cannot be your RealPrice contract. Use Chainlink feed address for getPriceFromFeed(), or call getPriceFromRealPrice() instead."
    );
  }

  const code = await provider.getCode(PRICE_FEED_ADDRESS);
  if (code === "0x") {
    throw new Error(`No contract at PRICE_FEED_ADDRESS ${PRICE_FEED_ADDRESS}. Wrong network or address.`);
  }

  const contract = new ethers.Contract(PRICE_FEED_ADDRESS, priceFeedAbi, provider);
  try {
    const data = await contract.latestRoundData();
    const price = Number(data[1]) / 1e8;
    console.log("AUD/USD (direct Chainlink feed):", price);
  } catch (e) {
    if (e.code === "BAD_DATA" || e.shortMessage?.includes("decode")) {
      console.error(
        "\nHint: latestRoundData() only works on the Chainlink price feed contract.\n" +
          "If you meant to use your wrapper contract, run: getPriceFromRealPrice()\n" +
          "and ensure PRICE_FEED_ADDRESS is the oracle from Chainlink docs, not RealPrice.\n"
      );
    }
    throw e;
  }
}

// Prefer this after deploying RealPrice (calls your contract’s getLatestPrice).
getPriceFromRealPrice().catch(console.error);

// Direct oracle (uncomment) — uses PRICE_FEED_ADDRESS = Chainlink feed only.
// getPriceFromFeed().catch(console.error);
