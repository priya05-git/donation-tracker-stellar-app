// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DonationTracker {
    struct Cause {
        address organizer;
        string name;
        string description;
        uint256 goalAmount;
        uint256 raisedAmount;
        uint32 donorCount;
        uint256 topDonation;
        bool isGoalMet;
        uint256 createdAt;
    }

    uint256 public causeCount;
    mapping(uint256 => Cause) public causes;
    
    // Mapping from causeId => donor => amount
    mapping(uint256 => mapping(address => uint256)) public donorTotals;
    // Mapping from causeId => donor => bool (has donated)
    mapping(uint256 => mapping(address => bool)) public hasDonated;

    event CauseCreated(
        uint256 indexed causeId,
        address indexed organizer,
        string name,
        uint256 goalAmount
    );

    event DonationReceived(
        uint256 indexed causeId,
        address indexed donor,
        uint256 amount,
        string message
    );

    function createCause(
        string memory _name,
        string memory _description,
        uint256 _goalAmount
    ) external {
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(_goalAmount > 0, "Goal amount must be > 0");

        causeCount++;
        causes[causeCount] = Cause({
            organizer: msg.sender,
            name: _name,
            description: _description,
            goalAmount: _goalAmount,
            raisedAmount: 0,
            donorCount: 0,
            topDonation: 0,
            isGoalMet: false,
            createdAt: block.timestamp
        });

        emit CauseCreated(causeCount, msg.sender, _name, _goalAmount);
    }

    function donateToCause(uint256 _causeId, string memory _message) external payable {
        require(msg.value > 0, "Donation must be > 0");
        require(_causeId > 0 && _causeId <= causeCount, "Cause does not exist");

        Cause storage cause = causes[_causeId];

        cause.raisedAmount += msg.value;
        
        if (msg.value > cause.topDonation) {
            cause.topDonation = msg.value;
        }
        
        if (cause.raisedAmount >= cause.goalAmount) {
            cause.isGoalMet = true;
        }

        if (!hasDonated[_causeId][msg.sender]) {
            hasDonated[_causeId][msg.sender] = true;
            cause.donorCount++;
        }

        donorTotals[_causeId][msg.sender] += msg.value;

        emit DonationReceived(_causeId, msg.sender, msg.value, _message);
    }

    function getCause(uint256 _causeId) external view returns (Cause memory) {
        require(_causeId > 0 && _causeId <= causeCount, "Cause does not exist");
        return causes[_causeId];
    }

    function getDonorTotal(uint256 _causeId, address _donor) external view returns (uint256) {
        return donorTotals[_causeId][_donor];
    }
}
