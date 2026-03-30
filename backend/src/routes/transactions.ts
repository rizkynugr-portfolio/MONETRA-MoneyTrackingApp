import { Router } from 'express';
import { prisma } from '../index';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticateToken); // Protect all routes

// Get all transactions for the logged-in user
router.get('/', async (req: AuthRequest, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user!.id },
      orderBy: { date: 'desc' }
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Create a new transaction
router.post('/', async (req: AuthRequest, res) => {
  try {
    const { type, amount, category, description, date } = req.body;
    
    if (!type || !amount || !category || !date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const transaction = await prisma.transaction.create({
      data: {
        type,
        amount: parseFloat(amount),
        category,
        description,
        date: new Date(date),
        userId: req.user!.id
      }
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

// Delete a transaction
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;
    
    // Ensure the transaction belongs to the user before deleting
    const transaction = await prisma.transaction.findUnique({ where: { id } });
    
    if (!transaction || transaction.userId !== req.user!.id) {
      return res.status(404).json({ error: 'Transaction not found or unauthorized' });
    }

    await prisma.transaction.delete({ where: { id } });
    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
});

export default router;
