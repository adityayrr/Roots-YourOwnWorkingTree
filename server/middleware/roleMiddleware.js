const WorkspaceMember = require("../models/WorkspaceMember");
const Workspace = require("../models/Workspace");
const Project = require("../models/Project");

const requireRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      let workspaceId = req.params.workspaceId || req.body.workspaceId;

      if (!workspaceId && req.params.id) {
        const ws = await Workspace.findById(req.params.id);
        if (ws) {
          workspaceId = ws._id;
        } else {
          const proj = await Project.findById(req.params.id);
          if (proj) {
            workspaceId = proj.workspaceId;
          }
        }
      }

      if (!workspaceId && req.params.projectId) {
        const proj = await Project.findById(req.params.projectId);
        if (proj) {
          workspaceId = proj.workspaceId;
        }
      }

      if (!workspaceId) {
        return res.status(400).json({ message: "Workspace ID is required" });
      }

      const member = await WorkspaceMember.findOne({
        workspaceId,
        userId: req.user.id,
      });

      if (!member) {
        return res
          .status(403)
          .json({ message: "Not a member of this workspace" });
      }

      if (!allowedRoles.includes(member.role)) {
        return res
          .status(403)
          .json({ message: "Insufficient permissions" });
      }

      req.memberRole = member.role;
      next();
    } catch (err) {
      next(err);
    }
  };
};

module.exports = requireRole;
