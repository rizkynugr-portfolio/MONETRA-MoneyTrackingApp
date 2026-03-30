"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const index_1 = require("../index");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticateToken); // Protect all routes
// Get all transactions for the logged-in user
router.get('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const transactions = yield index_1.prisma.transaction.findMany({
            where: { userId: req.user.id },
            orderBy: { date: 'desc' }
        });
        res.json(transactions);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
}));
// Create a new transaction
router.post('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { type, amount, category, description, date } = req.body;
        if (!type || !amount || !category || !date) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        const transaction = yield index_1.prisma.transaction.create({
            data: {
                type,
                amount: parseFloat(amount),
                category,
                description,
                date: new Date(date),
                userId: req.user.id
            }
        });
        res.status(201).json(transaction);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to create transaction' });
    }
}));
// Delete a transaction
router.delete('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.params.id;
        // Ensure the transaction belongs to the user before deleting
        const transaction = yield index_1.prisma.transaction.findUnique({ where: { id } });
        if (!transaction || transaction.userId !== req.user.id) {
            return res.status(404).json({ error: 'Transaction not found or unauthorized' });
        }
        yield index_1.prisma.transaction.delete({ where: { id } });
        res.json({ message: 'Transaction deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to delete transaction' });
    }
}));
exports.default = router;
