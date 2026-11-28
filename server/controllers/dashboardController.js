const Project = require("../models/Project");
const Task = require("../models/Task");
const Activity = require("../models/Activity");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const getDashboard = asyncHandler(async (req, res) => {
  const { workspaceId } = req.params;
  const now = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);

  const [projects, tasks, recentActivity] = await Promise.all([
    Project.find({ workspaceId }).lean(),
    Task.find({ workspaceId })
      .populate("assigneeIds", "name email avatarSeed")
      .populate("projectId", "name")
      .lean(),
    Activity.find({ workspaceId })
      .populate("actorId", "name email avatarSeed")
      .sort({ timestamp: -1 })
      .limit(10)
      .lean(),
  ]);

  const projectsWithProgress = projects.map((project) => {
    const projectTasks = tasks.filter(
      (t) => t.projectId && t.projectId._id.toString() === project._id.toString()
    );
    const totalProjectTasks = projectTasks.length;
    const completedTasks = projectTasks.filter((t) => t.status === "Done").length;
    const progress =
      totalProjectTasks > 0
        ? Math.round((completedTasks / totalProjectTasks) * 100)
        : 0;

    return {
      ...project,
      totalTasks: totalProjectTasks,
      completedTasks,
      progress,
    };
  });

  const totalTasks = tasks.length;
  const overdueTasks = tasks.filter((t) => {
    if (!t.dueDate || t.status === "Done") return false;
    return new Date(t.dueDate) < now;
  });

  const myTasks = tasks.filter((t) =>
    t.assigneeIds.some((a) => a._id.toString() === req.user.id)
  );

  const upcomingDeadlines = tasks
    .filter((t) => {
      if (!t.dueDate || t.status === "Done") return false;
      const due = new Date(t.dueDate);
      return due >= now && due <= nextWeek;
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  const completedCount = tasks.filter((t) => t.status === "Done").length;

  res.json({
    projects: projectsWithProgress,
    totalTasks,
    completedTasks: completedCount,
    overdueTasksCount: overdueTasks.length,
    overdueTasks,
    myTasksCount: myTasks.length,
    myTasks,
    upcomingDeadlines,
    recentActivity,
  });
});

module.exports = {
  getDashboard,
};
