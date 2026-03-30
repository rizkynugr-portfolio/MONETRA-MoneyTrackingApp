import { Router } from 'express';
import { prisma } from '../index';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticateToken);

// Get dashboard summary (Total Income, Total Expense, Balance)
router.get('/summary', async (req: AuthRequest, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user!.id }
    });

    const summary = transactions.reduce(
      (acc: { totalIncome: number; totalExpense: number; balance: number }, curr: any) => {
        if (curr.type === 'INCOME') {
          acc.totalIncome += curr.amount;
          acc.balance += curr.amount;
        } else if (curr.type === 'EXPENSE') {
          acc.totalExpense += curr.amount;
          acc.balance -= curr.amount;
        }
        return acc;
      },
      { totalIncome: 0, totalExpense: 0, balance: 0 }
    );

    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard summary' });
  }
});

export default router;
