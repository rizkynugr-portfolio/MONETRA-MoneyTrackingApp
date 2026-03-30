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
router.use(auth_1.authenticateToken);
// Get dashboard summary (Total Income, Total Expense, Balance)
router.get('/summary', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const transactions = yield index_1.prisma.transaction.findMany({
            where: { userId: req.user.id }
        });
        const summary = transactions.reduce((acc, curr) => {
            if (curr.type === 'INCOME') {
                acc.totalIncome += curr.amount;
                acc.balance += curr.amount;
            }
            else if (curr.type === 'EXPENSE') {
                acc.totalExpense += curr.amount;
                acc.balance -= curr.amount;
            }
            return acc;
        }, { totalIncome: 0, totalExpense: 0, balance: 0 });
        res.json(summary);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch dashboard summary' });
    }
}));
exports.default = router;
