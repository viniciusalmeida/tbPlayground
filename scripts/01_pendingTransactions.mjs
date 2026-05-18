import {
  createClient,
  TransferFlags,
  CreateTransferStatus
} from "tigerbeetle-node";

import defaultAccountParams from "../default/accountParams.mjs";
import defaultTransferParams from "../default/transferParams.mjs";
import accountAdapter from "../adapters/account.mjs";
import assert from "assert";

const client = createClient({ cluster_id: 0n, replica_addresses: [ process.env.TB_ADDRESS || '3000' ] });

async function main() {
  await client.createAccounts([ { ...defaultAccountParams, id: 1n },
                                { ...defaultAccountParams, id: 2n } ]);

  // Creating a pending transfer ---------------------------------------------------------------------------------------

  const pendingTransfer = await client.createTransfers([ { ...defaultTransferParams, id: 1n, amount: 10n,
                                                           debit_account_id: 1n, credit_account_id:2n,
                                                           flags: TransferFlags.pending } ]);
  assert.strictEqual(pendingTransfer[0].status, CreateTransferStatus.created);

  const accountsAfterPendingTransfer = await client.lookupAccounts([ 1n, 2n ]);
  console.log("Accounts after pending transfer:");
  console.log(accountsAfterPendingTransfer.map((account) => accountAdapter(account)));

  // Finalizing the pending transfer -----------------------------------------------------------------------------------
  //
  // + When the pending transfer is finalized, the post-pending transfer cannot exceed the original transfer
  // amount (but can be lower than it)

  const pendingTransferFinalization = await client.createTransfers([ { ...defaultTransferParams, id: 2n, amount: 10n,
                                                                       debit_account_id: 1n, credit_account_id:2n,
                                                                       flags: TransferFlags.post_pending_transfer,
                                                                       pending_id: 1n } ])
  assert.strictEqual(pendingTransferFinalization[0].status, CreateTransferStatus.created);

  const accountsAfterPendingTransferFinalization = await client.lookupAccounts([ 1n, 2n ]);
  console.log("Accounts after pending transfer finalized:");
  console.log(accountsAfterPendingTransferFinalization.map((account) => accountAdapter(account)));

  // Rolling back a pending transfer -----------------------------------------------------------------------------------
  //
  // + The amount of the void pending transfer must match the amount of the pending transfer (greater or lower values
  // gonna return errors)

  await client.createTransfers([ { ...defaultTransferParams, id: 3n, amount: 10n, debit_account_id: 1n,
                                   credit_account_id:2n, flags: TransferFlags.pending } ]);

  const pendingTransferRollback = await client.createTransfers([ { ...defaultTransferParams, id: 4n, amount: 10n,
                                                                   debit_account_id: 1n, credit_account_id:2n,
                                                                   flags: TransferFlags.void_pending_transfer,
                                                                   pending_id: 3n } ]);
  assert.strictEqual(pendingTransferRollback[0].status, CreateTransferStatus.created);

  const accountsAfterPendingTransferRolledBack = await client.lookupAccounts([ 1n, 2n ]);
  console.log("Accounts after rollback of the pending transfer:");
  console.log(accountsAfterPendingTransferRolledBack.map((account) => accountAdapter(account)));

}


main().then(() => {
  process.exit(0);
}).catch((e) => {
  console.error(e);
  process.exit(1);
});