const issueService = require('../services/issueService');
const {
  validateIssueBody,
  validateIssueId,
  validateIssueQuery,
} = require('../validators/issueValidator');

async function listIssues(req, res) {
  validateIssueQuery(req.query);
  const issues = await issueService.listIssues(req.query);
  return res.status(200).json(issues);
}

async function getIssue(req, res) {
  validateIssueId(req.params.id);
  const issue = await issueService.getIssue(req.params.id);
  return res.status(200).json(issue);
}

async function createIssue(req, res) {
  const data = validateIssueBody(req.body);
  const issue = await issueService.createIssue(data);
  return res.status(201).json(issue);
}

async function updateIssue(req, res) {
  validateIssueId(req.params.id);
  const data = validateIssueBody(req.body, { partial: true });
  const issue = await issueService.updateIssue(req.params.id, data);
  return res.status(200).json(issue);
}

async function deleteIssue(req, res) {
  validateIssueId(req.params.id);
  const issue = await issueService.deleteIssue(req.params.id);
  return res.status(200).json(issue);
}

module.exports = {
  createIssue,
  deleteIssue,
  getIssue,
  listIssues,
  updateIssue,
};
