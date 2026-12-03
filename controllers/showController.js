const Show = require('../models/Show');

exports.getAllShows = async (req, res) => {
    const shows = await Show.find().sort({ date: 1 });
    res.json(shows);
};

exports.getShow = async (req, res) => {
    const show = await Show.findById(req.params.id);
    if (!show) return res.status(404).json({ message: 'Show not found' });
    res.json(show);
};

exports.createShow = async (req, res) => {
    const show = await Show.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(show);
};

exports.updateShow = async (req, res) => {
    const show = await Show.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!show) return res.status(404).json({ message: 'Show not found' });
    res.json(show);
};

exports.deleteShow = async (req, res) => {
    await Show.findByIdAndDelete(req.params.id);
    res.json({ message: 'Show deleted' });
};