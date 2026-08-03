const {
  getDashboardSummary,
  getRecentActivity,
  getRecentPatients,
  getTodayAppointments,
  getWeeklyAppointmentCounts,
} = require("../models/dashboardModel");

async function buildDashboard(
  userId
) {
  const [
    summary,
    todayAppointments,
    weeklyAppointments,
    recentPatients,
    recentActivity,
  ] = await Promise.all([
    getDashboardSummary(userId),
    getTodayAppointments(),
    getWeeklyAppointmentCounts(),
    getRecentPatients(),
    getRecentActivity(userId),
  ]);

  return {
    summary,
    todayAppointments,
    weeklyAppointments,
    recentPatients,
    recentActivity,
  };
}

module.exports = {
  buildDashboard,
};
