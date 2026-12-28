import Ticket from "../models/ticket.model.js";
import User from "../models/user.model.js";

export const getDashboardStats = async (req, res) => {
  try {
    const role = String(req.user.role).trim().toLowerCase();
    if (!["admin", "lab_assistant", "moderator", "student"].includes(role)) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const userId = req.user._id;

    const matchStage = {};
    if (role === "moderator") {
      matchStage.assignedModerator = userId;
    } else if (role === "student") {
      matchStage.createdBy = userId;
    }

    const ticketStatsPromise = Ticket.aggregate([
      { $match: matchStage },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                assigned: {
                  $sum: {
                    $cond: [
                      { $ne: [{ $ifNull: ["$assignedModerator", null] }, null] },
                      1,
                      0,
                    ],
                  },
                },
                unassigned: {
                  $sum: {
                    $cond: [
                      { $eq: [{ $ifNull: ["$assignedModerator", null] }, null] },
                      1,
                      0,
                    ],
                  },
                },
                totalComments: {
                  $sum: { $size: { $ifNull: ["$comments", []] } },
                },
              },
            },
            { $project: { _id: 0 } },
          ],
          byStatus: [
            { $group: { _id: "$status", count: { $sum: 1 } } },
          ],
          recentActivity: [
            { $sort: { createdAt: -1 } },
            { $limit: 5 },
            { $project: { _id: 1, title: 1, status: 1, createdAt: 1 } },
          ],
        },
      },
    ]);

    const rolesPromise = role === "admin"
      ? User.aggregate([
          { $group: { _id: "$role", count: { $sum: 1 } } },
        ])
      : Promise.resolve(null);

    const [ticketResults, userRoleResults] = await Promise.all([
      ticketStatsPromise,
      rolesPromise,
    ]);

    const [ticketStats = {}] = ticketResults[0]?.summary ?? [];
    const statusCounts = Object.fromEntries(
      (ticketResults[0]?.byStatus ?? []).map(({ _id, count }) => [_id, count])
    );

    const tickets = { total: ticketStats.total ?? 0 };
    if (role === "admin" || role === "lab_assistant") {
      tickets.assigned = ticketStats.assigned ?? 0;
      tickets.unassigned = ticketStats.unassigned ?? 0;
      tickets.totalComments = ticketStats.totalComments ?? 0;
    } else if (role === "moderator") {
      tickets.totalComments = ticketStats.totalComments ?? 0;
    } else if (role === "student") {
      tickets.assigned = ticketStats.assigned ?? 0;
      tickets.unassigned = ticketStats.unassigned ?? 0;
    }

    const response = {
      success: true,
      role,
      tickets,
      status: {
        open: statusCounts.open ?? 0,
        inProgress: statusCounts.in_progress ?? 0,
        resolved: statusCounts.resolved ?? 0,
        closed: statusCounts.closed ?? 0,
      },
      recentActivity: ticketResults[0]?.recentActivity ?? [],
    };

    if (role === "admin") {
      const roleCounts = Object.fromEntries(
        (userRoleResults ?? []).map(({ _id, count }) => [_id, count])
      );
      response.roles = {
        total: (userRoleResults ?? []).reduce((total, { count }) => total + count, 0),
        student: roleCounts.student ?? 0,
        moderator: roleCounts.moderator ?? 0,
        lab_assistant: roleCounts.lab_assistant ?? 0,
        admin: roleCounts.admin ?? 0,
      };
    }

    return res.status(200).json(response);
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard stats",
    });
  }
};
