import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { errorHandler, notFoundHandler } from './middleware/error.middleware';

import authRouter from './modules/auth/route';
import userRouter from './modules/user/route';
import menuRouter from './modules/menu/route';
import tableRouter from './modules/table/route';
import inventoryRouter from './modules/inventory/route';
import recipeRouter from './modules/recipe/route';
import riderRouter from './modules/rider/route';
import orderRouter from './modules/order/route';
import paymentRouter from './modules/payment/route';
import expenseRouter from './modules/expense/route';
import analyticsRouter from './modules/analytics/route';

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/menu', menuRouter);
app.use('/api/tables', tableRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/recipes', recipeRouter);
app.use('/api/riders', riderRouter);
app.use('/api/orders', orderRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/expenses', expenseRouter);
app.use('/api/analytics', analyticsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
