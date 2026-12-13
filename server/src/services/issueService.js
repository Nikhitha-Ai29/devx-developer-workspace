const Issue = require('../models/Issue');

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function listIssues({ search, status, priority }) {
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  if (search && search.trim()) {
    const expression = new RegExp(escapeRegExp(search.trim()), 'i');
    filter.$or = [{ title: expression }, { description: expression }];
  }

  return Issue.find(filter).sort({ createdAt: -1 });
}

async function getIssue(id) {
  const issue = await Issue.findById(id);
  if (!issue) {
    const error = new Error('Issue not found.');
    error.statusCode = 404;
    throw error;
  }
  return issue;
}

function createIssue(data) {
  return Issue.create(data);
}

async function updateIssue(id, data) {
  const issue = await Issue.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!issue) {
    const error = new Error('Issue not found.');
    error.statusCode = 404;
    throw error;
  }
  return issue;
}

async function deleteIssue(id) {
  const issue = await Issue.findByIdAndDelete(id);
  if (!issue) {
    const error = new Error('Issue not found.');
    error.statusCode = 404;
    throw error;
  }
  return issue;
}

module.exports = {
  createIssue,
  deleteIssue,
  getIssue,
  listIssues,
  updateIssue,
};
