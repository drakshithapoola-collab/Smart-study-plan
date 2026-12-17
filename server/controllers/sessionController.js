const Session = require('../models/StudySession');

const FIELDS = ['subject', 'topic', 'studyDate', 'duration', 'reminderTime', 'status'];
// Only allow known fields, so a request can never change the owner
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
// Every lookup includes the logged-in user's id
const findOwn = (req) => Session.findOne({ _id: req.params.id, user: req.userId });
const missing = (res) => res.status(404).json({ message: 'Study session not found' });
const sort = { studyDate: 1, reminderTime: 1 };

exports.create = async (req, res) => {
  const session = await Session.create({ ...pick(req.body), user: req.userId });
  res.status(201).json(session);
};

exports.getAll = async (req, res) => {
  res.json(await Session.find({ user: req.userId }).sort(sort));
};

// The browser sends ?date=YYYY-MM-DD so "today" follows the student's clock, not the server's
exports.getToday = async (req, res) => {
  const day = req.query.date || new Date().toISOString().slice(0, 10);
  const start = new Date(`${day}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime())) return res.status(400).json({ message: 'Invalid date' });
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  res.json(await Session.find({ user: req.userId, studyDate: { $gte: start, $lt: end } }).sort(sort));
};

exports.getOne = async (req, res) => {
  const session = await findOwn(req);
  session ? res.json(session) : missing(res);
};

exports.update = async (req, res) => {
  const session = await findOwn(req);
  if (!session) return missing(res);
  session.set(pick(req.body));
  res.json(await session.save()); // save() runs all validators
};

exports.updateStatus = async (req, res) => {
  const { status } = req.body || {};
  if (!['Pending', 'Completed'].includes(status))
    return res.status(400).json({ message: 'Status must be Pending or Completed' });
  const session = await findOwn(req);
  if (!session) return missing(res);
  session.status = status;
  res.json(await session.save());
};

exports.remove = async (req, res) => {
  const session = await Session.findOneAndDelete({ _id: req.params.id, user: req.userId });
  session ? res.json({ message: 'Session deleted' }) : missing(res);
};
