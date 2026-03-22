// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

interface AggregatorV3Interface {
  function decimals() external view returns (uint8);
  function description() external view returns (string memory);
  function version() external view returns (uint256);
  function getRoundData(uint80 _roundId) external view returns (
    uint80 roundId,
    int256 answer,
    uint256 startedAt,
    uint256 updatedAt,
    uint80 answeredInRound
  );
  function latestRoundData() external view returns (
    uint80 roundId,
    int256 answer,
    uint256 startedAt,
    uint256 updatedAt,
    uint80 answeredInRound
  );
}

contract RealPrice {
    AggregatorV3Interface internal priceFeed;

    constructor() {
        // Polygon AUD/USD
        priceFeed = AggregatorV3Interface(0x298619601ebCd58d0b526963Deb2365B485Edc74);
    }

    function getPriceFeedAddress() public view returns (address) {
        return address(priceFeed);
    }

    function setPriceFeedAddress(address _priceFeed) public {
        require(_priceFeed != address(0), "Invalid: zero address");
        priceFeed = AggregatorV3Interface(_priceFeed);
    }

    function getLatestPrice() public view returns (int) {
        (
            uint80 roundID,
            int price,
            ,  // startedAt - unused
            ,  // timeStamp - unused
            uint80 answeredInRound
        ) = priceFeed.latestRoundData();

        // Stale check: answer must be for current round
        require(answeredInRound >= roundID, "Stale price");
        require(price > 0, "Invalid price");

        return price; // 8 decimals usually
    }
}
