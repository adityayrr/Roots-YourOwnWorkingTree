const Project = require("../models/Project");
const ProjectMember = require("../models/ProjectMember");
const Task = require("../models/Task");
const WorkspaceMember = require("../models/WorkspaceMember");
const logActivity = require("../utils/logActivity");
const createNotification = require("../utils/createNotification");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const getProjects = asyncHandler(async (req, res) => {
  const { workspaceId } = req.params;

  const projects = await Project.find({ workspaceId });

  const projectsWithProgress = await Promise.all(
    projects.map(async (project) => {
      const totalTasks = await Task.countDocuments({ projectId: project._id });
      const doneTasks = await Task.countDocuments({
        projectId: project._id,
        status: "Done",
      });
      return {
        ...project.toObject(),
        totalTasks,
        doneTasks,
        progress: totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
      };
    })
  );

  res.json(projectsWithProgress);
});

const createProject = asyncHandler(async (req, res) => {
  const { workspaceId } = req.params;
  const { name, description, startDate, endDate } = req.body;

  const project = await Project.create({
    workspaceId,
    name,
    description,
    ownerId: req.user.id,
    startDate,
    endDate,
  });

  await ProjectMember.create({
    projectId: project._id,
    userId: req.user.id,
  });

  await logActivity({
    workspaceId,
    projectId: project._id,
    actorId: req.user.id,
    action: "created project",
    entityType: "Project",
    entityId: project._id,
  });

  const workspaceMembers = await WorkspaceMember.find({ workspaceId });
  for (const member of workspaceMembers) {
    if (member.userId.toString() !== req.user.id) {
      await createNotification({
        userId: member.userId,
        workspaceId,
        message: `New project "${name}" was created`,
        type: "project_created",
        entityId: project._id,
      });
    }
  }

  res.status(201).json(project);
});

const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  res.json(project);
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  const { name, description, startDate, endDate, status } = req.body;
  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;
  if (startDate !== undefined) project.startDate = startDate;
  if (endDate !== undefined) project.endDate = endDate;
  if (status !== undefined) project.status = status;

  await project.save();

  res.json(project);
});

const archiveProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  project.status = "archived";
  await project.save();

  res.json(project);
});

const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  await Task.deleteMany({ projectId: project._id });
  await ProjectMember.deleteMany({ projectId: project._id });
  await Project.findByIdAndDelete(req.params.id);

  res.json({ message: "Project deleted" });
});

const addProjectMember = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  const workspaceMember = await WorkspaceMember.findOne({
    workspaceId: project.workspaceId,
    userId,
  });

  if (!workspaceMember) {
    res.status(400);
    throw new Error("User is not a member of the workspace");
  }

  const existing = await ProjectMember.findOne({
    projectId: project._id,
    userId,
  });

  if (existing) {
    res.status(400);
    throw new Error("User is already a project member");
  }

  const member = await ProjectMember.create({
    projectId: project._id,
    userId,
  });

  res.status(201).json(member);
});

const removeProjectMember = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const member = await ProjectMember.findOneAndDelete({
    projectId: req.params.id,
    userId,
  });

  if (!member) {
    res.status(404);
    throw new Error("Project member not found");
  }

  res.json({ message: "Project member removed" });
});

module.exports = {
  getProjects,
  createProject,
  getProject,
  updateProject,
  archiveProject,
  deleteProject,
  addProjectMember,
  removeProjectMember,
};
