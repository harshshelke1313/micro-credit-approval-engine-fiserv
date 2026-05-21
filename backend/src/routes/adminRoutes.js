const express = require("express");
const router = express.Router();
const { verifyToken, requireRole } = require("../middleware/auth");
const { getAllUsers, getAllApplications, getAdminAnalytics, getUserApplications } = require("../controllers/adminController");

// All admin routes require authentication AND admin role
router.use(verifyToken, requireRole("admin"));

router.get("/users",                         getAllUsers);
router.get("/applications",                  getAllApplications);
router.get("/analytics",                     getAdminAnalytics);
router.get("/users/:userId/applications",    getUserApplications);

module.exports = router;
