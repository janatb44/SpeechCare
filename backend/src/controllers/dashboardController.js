const {
  buildDashboard,
} = require("../services/dashboardService");

async function getDashboard(
  request,
  response
) {
  const dashboard =
    await buildDashboard(
      request.user.id
    );

  return response.json({
    dashboard,
  });
}

module.exports = {
  getDashboard,
};
