import { Group } from "../models/group.model";
// Creating a new group
export const createGroup = async (req, res) => {
  try {
    const creatorId = req.user._id;
    const { name, members, groupIcon } = req.body;
    // Validate inputs
    if (!name || !Array.isArray(members) || members.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Group name or members are not provided",
      });
    }

    // Create new grooup document
    const newGroup = new Group({
      name,
      members,
      groupIcon,
      creator: creatorId,
    });
    await newGroup.save();

    // Return success response
    return res.status(200).json({
      success: true,
      message: "Group created successfully",
      group: newGroup,
    });
  } catch (error) {
    console.log("Error during group creation:", error);
    return res.status(500).json({
      success: false,
      message: "internal server error during group creation",
    });
  }
};

// Fetching groups for a user
export const getGroups = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find groups where the user is a member
    const groupList = await Group.find({ members: userId })
      .populate("members", "fullname username profilePic")
      .populate("admin", "fullname username profilePic")
      .populate("creator", "fullname username profilePic")
      .sort({ updatedAt: -1 })
      .lean(); // convert mongoose docs to plain JS objects
    /*Disadvantages:
      If you use .lean(), you lose all the Mongoose document helper methods (like .save(), .populate(), .validate(), .updateOne() on document, etc.) — because it’s no longer a Mongoose document, just plain data.
    */

    //   If no groups are found
    if (groupList.length === 0) {
      return res.status(200).json({
        success: true,
        message: "You are not part of any groups yet.",
        groups: [],
      });
    }

    // Return success response
    return res.status(200).json({
      success: true,
      message: "Successfully fetched list of groups",
      groups: groupList,
    });
  } catch (error) {
    console.log("Error during fetching group list:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while fetching group list",
    });
  }
};
