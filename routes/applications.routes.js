const express = require("express");
const router = express.Router();
const { getAllApplications, getStatus, getApplicationsById, createApplication, updateApplication, deleteApplication } = require("../controllers/applications.controller");

//get all applications
router.get("/", getAllApplications);

//getapplication based on status
router.get("/status", getStatus);

router.get("/:id", getApplicationsById);

//create application
router.post("/", createApplication);

//update application
router.put("/:id", updateApplication);

//delete application
router.delete("/:id", deleteApplication);


module.exports = router;