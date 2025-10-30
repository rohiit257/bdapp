const fs = require('fs');
const path = require('path');

// Read test transactions
const transactions = JSON.parse(fs.readFileSync(path.join(__dirname, 'test-transactions.json'), 'utf8'));

async function sendTransaction(transaction) {
  try {
    const response = await fetch('http://localhost:3000/api/v1/transactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transaction)
    });
    
    const result = await response.json();
    console.log(`✅ Sent transaction for user ${transaction.userId}: ${transaction.amount} ${transaction.currency} from ${transaction.location}`);
    console.log(`   Response: ${JSON.stringify(result)}`);
    return result;
  } catch (error) {
    console.error(`❌ Error sending transaction:`, error.message);
  }
}

async function sendAllTransactions() {
  console.log(`🚀 Sending ${transactions.length} test transactions...\n`);
  
  for (let i = 0; i < transactions.length; i++) {
    const transaction = transactions[i];
    console.log(`\n📤 Transaction ${i + 1}/${transactions.length}:`);
    await sendTransaction(transaction);
    
    // Add small delay between transactions to trigger rapid transaction detection
    if (i < 4) { // First 5 transactions for user 583782 will be rapid
      await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
    } else {
      await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay for others
    }
  }
  
  console.log('\n🎉 All transactions sent! Check your fraud detection and alert services for results.');
}

// Check if transaction service is running
async function checkService() {
  try {
    const response = await fetch('http://localhost:3000/api/v1/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    return true;
  } catch (error) {
    console.error('❌ Transaction service is not running on port 3000');
    console.log('Please start it with: node transaction-service.js');
    return false;
  }
}

// Main execution
async function main() {
  console.log('🔍 Checking if transaction service is running...');
  
  const serviceRunning = await checkService();
  if (!serviceRunning) {
    process.exit(1);
  }
  
  console.log('✅ Transaction service is running!\n');
  await sendAllTransactions();
}

main().catch(console.error);
