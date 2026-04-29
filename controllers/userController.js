import User from '../models/User.js';

export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ role: 'user' }).select('-password');
        res.status(200).json({ status: 'success', results: users.length, data: { users } });
    } catch (err) {
        res.status(404).json({ status: 'fail', message: err.message });
    }
};

export const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        res.status(200).json({ status: 'success', data: { user } });
    } catch (err) {
        res.status(404).json({ status: 'fail', message: 'User not found' });
    }
};

export const updateUser = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.status(200).json({ status: 'success', data: { user } });
    } catch (err) {
        res.status(404).json({ status: 'fail', message: err.message });
    }
};

export const deleteUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.status(204).json({ status: 'success', data: null });
    } catch (err) {
        res.status(404).json({ status: 'fail', message: err.message });
    }
};
