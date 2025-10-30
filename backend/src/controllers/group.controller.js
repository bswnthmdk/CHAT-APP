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

    // Create new group document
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

// Add/Remove members
export const updateGroupMembers = async (req, res) => {
  try {
    const userId = req.user._id; // The requesting admin id
    const groupId = req.params.groupId; // The group id
    const { membersToAdd = [], membersToRemove = [] } = req.body; // If the frontend forgets to send one of them, then that variable will be undefined.

    // Validate input
    if (
      !Array.isArray(membersToAdd) ||
      !Array.isArray(membersToRemove) ||
      (membersToAdd.length === 0 && membersToRemove.length === 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid member to add or remove.",
      });
    }

    // Find group
    const group = await Group.findById(groupId).select(" members admin");
    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found.",
      });
    }

    // Check admin rights
    const isAdmin = group.admin.some((adminId) => adminId.equals(userId));
    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only admins can update group members.",
      });
    }

    // Add new members (avoid duplicates by using Set)
    if (membersToAdd.length > 0) {
      group.members = [...new Set([...group.members, ...membersToAdd])];
    }

    // Remove members
    if (membersToRemove.length > 0) {
      group.members = group.members.filter(
        (memberId) => !membersToRemove.includes(memberId.toString())
      );
    }

    await group.save();

    return res.status(200).json({
      success: true,
      message: "Group members updated successfully.",
      updatedMembers: group.members,
    });
  } catch (error) {
    console.error("Error updating group members:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while updating group members.",
    });
  }
};

// Add or Remove admins
export const updateGroupAdmins = async (req, res) => {
  try {
    const userId = req.user._id; // the logged-in user (creator)
    const groupId = req.params.groupId;
    const { adminsToAdd = [], adminsToRemove = [] } = req.body;

    // Validate input
    if (
      !Array.isArray(adminsToAdd) ||
      !Array.isArray(adminsToRemove) ||
      (adminsToAdd.length === 0 && adminsToRemove.length === 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid member to add or remove.",
      });
    }

    // Fetch group
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found.",
      });
    }

    // Check creator permission
    if (group.creator.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the group creator can update admins.",
      });
    }

    // Ensure admins being added are existing members
    const invalidAdd = adminsToAdd.filter(
      (id) => !group.members.map((m) => m.toString()).includes(id)
    );
    if (invalidAdd.length > 0) {
      return res.status(400).json({
        success: false,
        message: "All admins to be added must be members of the group.",
      });
    }

    // Add new admins (avoid duplicates)
    for (const id of adminsToAdd) {
      if (!group.admin.map((a) => a.toString()).includes(id)) {
        group.admin.push(id);
      }
    }

    // Remove admins (except the creator)
    group.admin = group.admin.filter(
      (id) =>
        !adminsToRemove.includes(id.toString()) &&
        id.toString() !== group.creator.toString()
    );

    await group.save();

    // Return updated list
    return res.status(200).json({
      success: true,
      message: "Group admins updated successfully.",
      admins: group.admin,
    });
  } catch (error) {
    console.log("Error during updating admins:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during updating group admins.",
    });
  }
};

// Update group info
export const updateGroupInfo = async (req, res) => {};
