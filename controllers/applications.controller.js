const fs = require("fs");
const path = require("path");

const DATA_PATH = path.join(__dirname, "../data.json");

function readData() {
    const raw = fs.readFileSync(DATA_PATH, "utf-8");
    return JSON.parse(raw).applications;
}

function writeData(applications) {
    fs.writeFileSync(DATA_PATH, JSON.stringify({ applications }, null, 2));
}

function sendSuccess(res, status, data) {
    res.status(status).json({ success: true, data });
}

function sendError(res, status, message) {
    res.status(status).json({ success: false, error: message });
}

exports.getAllApplications = (req, res) => {
    const { status, sort, page, limit } = req.query;
    let result = readData();

    if (status) {
        result = result.filter(app => app.status === status);
    }
    if (sort === "date") {
        result = result.slice().sort((a, b) => (a.appliedDate > b.appliedDate ? 1 : -1));
    }
    if (page && limit) {
        const pageNum = Number(page);
        const limitNum = Number(limit);

        const start = (pageNum - 1) * limitNum;

        result = result.slice(start, start + limitNum);
    }
    sendSuccess(res, 200, result);
}

exports.getApplicationsById = (req, res) => {
    const id = Number(req.params.id);
    const application = readData().find(app => app.id === id);
    if (!application) {
        return sendError(res, 404, "not found");
    }
    sendSuccess(res, 200, application);
}

exports.getStatus = (req, res) => {

}

exports.createApplication = (req, res) => {
    const { company, role, status } = req.body;
    if (!company || !role || !status) {
        return sendError(res, 400, "missing required fields");
    }
    const applications = readData();
    const nextId = applications.length > 0 ? Math.max(...applications.map(app => app.id)) + 1 : 1;
    const appliedDate = new Date().toISOString().split("T")[0];
    const newApplication = {
        id: nextId,
        company,
        role,
        status: status || "applied",
        appliedDate
    }
    applications.push(newApplication);
    writeData(applications);
    sendSuccess(res, 201, newApplication);
}

exports.updateApplication = (req, res) => {
    const id = Number(req.params.id)
    const applications = readData();
    const app = applications.find(app => app.id === id);
    if (!app) {
        return sendError(res, 404, "not found");
    }
    const { company, role, status } = req.body;
    if (company != undefined) app.company = company;
    if (role != undefined) app.role = role;
    if (status != undefined) app.status = status;
    writeData(applications);
    sendSuccess(res, 200, app);
}

exports.deleteApplication = (req, res) => {
    const id = Number(req.params.id);
    const applications = readData();

    const index = applications.findIndex(app => app.id === id);
    if (index === -1) {
        return sendError(res, 404, "not found");
    }
    applications.splice(index, 1);
    writeData(applications);
    res.status(204).send();
}
