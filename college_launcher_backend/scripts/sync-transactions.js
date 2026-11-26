require('dotenv').config();
const mongoose = require('mongoose');
const Payment = require('../src/database/models/Payment');
const Withdrawal = require('../src/database/models/Withdrawal');
const Transaction = require('../src/database/models/Transaction');
const Invoice = require('../src/database/models/Invoice');
const User = require('../src/database/models/User');

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // 1. Clear existing transactions to avoid duplicates during seeding
    await Transaction.deleteMany({});
    console.log("Cleared existing Transactions");

    // 2. Clear existing refund invoices to avoid duplicates during seeding
    await Invoice.deleteMany({ type: 'refund' });
    console.log("Cleared existing Refund Invoices");

    // 3. Sync Successful Payments to Transactions
    const successfulPayments = await Payment.find({
      status: { $in: ['success', 'approved', 'refunded'] }
    });
    console.log(`Found ${successfulPayments.length} successful/approved payments to sync.`);

    for (const payment of successfulPayments) {
      // Create credit transaction for the payment
      const creditTx = await Transaction.create({
        userId:         payment.userId,
        type:           'credit',
        amount:         payment.amount,
        balanceAfter:   undefined, // direct platform payment, not wallet-based
        source:         'payment',
        referenceId:    payment._id,
        referenceModel: 'Payment',
        description:    `Application fee payment captured. RP Ref: ${payment.razorpayPaymentId || payment.paymentId || 'N/A'}`,
        status:         'success',
        createdAt:      payment.createdAt
      });
      console.log(`Created credit Transaction ${creditTx._id} for Payment ${payment._id}`);

      // If the payment was refunded (has refundAmount > 0), create a debit transaction and a refund invoice
      if (payment.refundAmount && payment.refundAmount > 0) {
        // Create debit transaction for the refund
        const debitTx = await Transaction.create({
          userId:         payment.userId,
          type:           'debit',
          amount:         payment.refundAmount,
          balanceAfter:   undefined,
          source:         'refund',
          referenceId:    payment._id,
          referenceModel: 'Payment',
          description:    `Refund processed. Ref: ${payment.refundId}`,
          status:         'success',
          createdAt:      payment.refundedAt || payment.updatedAt
        });
        console.log(`Created debit (refund) Transaction ${debitTx._id} for Payment ${payment._id}`);

        // Create refund invoice
        const refundInvoice = await Invoice.create({
          userId: payment.userId,
          paymentId: payment._id,
          type:   'refund',
          invoiceNumber: `REF-${Date.now()}-${payment._id.toString().substring(18)}`,
          items:  [{ description: `Refund for application payment`, quantity: 1, unitPrice: payment.refundAmount, amount: payment.refundAmount }],
          subtotal: payment.refundAmount,
          taxRate:  0,
          tax:      0,
          total:    payment.refundAmount,
          status:   'paid',
          paidAt:   payment.refundedAt || payment.updatedAt,
          notes:    `Refund processed. RP Ref: ${payment.refundId}`,
          metadata: { originalPaymentId: payment._id, refundId: payment.refundId }
        });
        console.log(`Created Refund Invoice ${refundInvoice._id} for Payment ${payment._id}`);
      }
    }

    // 4. Sync Processed Withdrawals to Transactions
    const processedWithdrawals = await Withdrawal.find({
      status: { $in: ['processed', 'approved'] }
    });
    console.log(`Found ${processedWithdrawals.length} processed/approved withdrawals to sync.`);

    for (const withdrawal of processedWithdrawals) {
      const debitTx = await Transaction.create({
        userId:         withdrawal.userId,
        type:           'debit',
        amount:         withdrawal.amount,
        balanceAfter:   undefined, // wallet balance after can be updated or left empty for simplicity
        source:         'withdrawal',
        referenceId:    withdrawal._id,
        referenceModel: 'Withdrawal',
        description:    `Payout processed. Ref: ${withdrawal.transactionRef || 'N/A'}`,
        status:         'success',
        createdAt:      withdrawal.processedAt || withdrawal.createdAt
      });
      console.log(`Created debit (withdrawal) Transaction ${debitTx._id} for Withdrawal ${withdrawal._id}`);
    }

    // 5. Create some additional dynamic mock transactions to show a robust list
    // Let's find some users (agents, students)
    const users = await User.find({ role: { $in: ['agent', 'student'] } }).limit(5);
    if (users.length > 0) {
      console.log("Adding some mock transactions for testing...");
      for (let i = 0; i < 3; i++) {
        const user = users[i % users.length];
        const mockTx = await Transaction.create({
          userId:         user._id,
          type:           i % 2 === 0 ? 'credit' : 'debit',
          amount:         (i + 1) * 2500,
          balanceAfter:   (i + 1) * 5000,
          source:         i % 2 === 0 ? 'commission' : 'withdrawal',
          description:    i % 2 === 0 ? 'Referral commission credited' : 'Wallet withdrawal processed',
          status:         'success',
          createdAt:      new Date(Date.now() - i * 24 * 60 * 60 * 1000)
        });
        console.log(`Created mock Transaction ${mockTx._id} for User ${user.name}`);
      }
    }

    console.log("Database Sync Completed Successfully!");
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    await mongoose.disconnect();
  }
};

run();
