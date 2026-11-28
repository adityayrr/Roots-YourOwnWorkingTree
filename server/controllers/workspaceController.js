const Workspace = require("../models/Workspace");
const WorkspaceMember = require("../models/WorkspaceMember");
const logActivity = require("../utils/logActivity");
const crypto = require("crypto");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const getWorkspaces = asyncHandler(async (req, res) => {
  const memberships = await WorkspaceMember.find({ userId: req.user.id });
  const workspaceIds = memberships.map((m) => m.workspaceId);
  const workspaces = await Workspace.find({ _id: { $in: workspaceIds } });

  res.json(workspaces);
});

const createWorkspace = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  const inviteCode =
    "ROOTS-" + crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 4);

  const workspace = await Workspace.create({
    name,
    description,
    ownerId: req.user.id,
    inviteCode,
  });

  await WorkspaceMember.create({
    workspaceId: workspace._id,
    userId: req.user.id,
    role: "owner",
  });

  await logActivity({
    workspaceId: workspace._id,
    actorId: req.user.id,
    action: "created workspace",
    entityType: "Workspace",
    entityId: workspace._id,
  });

  res.status(201).json(workspace);
});

const getWorkspace = asyncHandler(async (req, res) => {
  const workspace = await Workspace.findById(req.params.id);
  if (!workspace) {
    res.status(404);
    throw new Error("Workspace not found");
  }

  res.json(workspace);
});

const updateWorkspace = asyncHandler(async (req, res) => {
  const workspace = await Workspace.findById(req.params.id);
  if (!workspace) {
    res.status(404);
    throw new Error("Workspace not found");
  }

  const { name, description } = req.body;
  if (name !== undefined) workspace.name = name;
  if (description !== undefined) workspace.description = description;

  await workspace.save();

  res.json(workspace);
});

const joinWorkspace = asyncHandler(async (req, res) => {
  const { inviteCode } = req.body;

  const workspace = await Workspace.findOne({ inviteCode });
  if (!workspace) {
    res.status(404);
    throw new Error("Invalid invite code");
  }

  const existingMember = await WorkspaceMember.findOne({
    workspaceId: workspace._id,
    userId: req.user.id,
  });

  if (existingMember) {
    res.status(400);
    throw new Error("Already a member of this workspace");
  }

  await WorkspaceMember.create({
    workspaceId: workspace._id,
    userId: req.user.id,
    role: "member",
  });

  await logActivity({
    workspaceId: workspace._id,
    actorId: req.user.id,
    action: "joined workspace",
    entityType: "Workspace",
    entityId: workspace._id,
  });

  res.json(workspace);
});

const getMembers = asyncHandler(async (req, res) => {
  const members = await WorkspaceMember.find({
    workspaceId: req.params.id,
  }).populate("userId", "name email avatarSeed bio");

  res.json(members);
});

const updateMemberRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const { id, userId } = req.params;

  if (userId === req.user.id) {
    res.status(400);
    throw new Error("Cannot change your own role");
  }

  const member = await WorkspaceMember.findOne({
    workspaceId: id,
    userId,
  });

  if (!member) {
    res.status(404);
    throw new Error("Member not found");
  }

  member.role = role;
  await member.save();

  res.json(member);
});

const removeMember = asyncHandler(async (req, res) => {
  const { id, userId } = req.params;

  if (userId === req.user.id) {
    res.status(400);
    throw new Error("Cannot remove yourself");
  }

  const member = await WorkspaceMember.findOneAndDelete({
    workspaceId: id,
    userId,
  });

  if (!member) {
    res.status(404);
    throw new Error("Member not found");
  }

  res.json({ message: "Member removed" });
});

module.exports = {
  getWorkspaces,
  createWorkspace,
  getWorkspace,
  updateWorkspace,
  joinWorkspace,
  getMembers,
  updateMemberRole,
  removeMember,
};
