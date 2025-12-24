const express = require('express');
const Customer = require('../mongodb/models/customer');
const User = require('../mongodb/models/user');
const auth = require('../middleware/auth');
const {customerSchema} = require('../validation');

const router = express.Router();

// list all customers for user
router.get('/', auth, async (req, res) => {
    const customers = await Customer.find({owner: req.user.id}).select('fullName email').lean();
    res.json(customers);
});

// add customer per owner
router.post('/', auth, async (req, res) => {
    const {error, value} = customerSchema.validate(req.body);
    if (error) return res.status(400).json({error: error.message});

    // ensure owner exists
    const owner = await User.findById(req.user.id);
    if (!owner) return res.status(401).json({error: 'Owner not found'});

    try {
        const customer = new Customer({
            owner: owner._id,
            fullName: value.fullName,
            email: value.email,
            phone: value.phone,
            birthdate: value.birthdate
        });
        await customer.save();
        res.status(201).json({message: 'Customer created'});
    } catch (e) {
        if (e.code === 11000) return res.status(409).json({error: 'Customer with this email already exists'});
        throw e;
    }
});

// get customer details by id per owner
router.get('/:id', auth, async (req, res) => {
    const id = req.params.id;
    // Validate MongoDB ObjectId (24 hex chars)
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) return res.status(400).json({error: 'Invalid id'});

    const customer = await Customer.findOne({owner: req.user.id, _id: id}).select('-owner -__v').lean();
    if (!customer) return res.status(404).json({error: 'Customer not found'});
    res.json(customer);
});

module.exports = router;
