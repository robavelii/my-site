import React, { useState } from 'react';

/**
 * One deal through Escrow's real state machine and ledger (backend/…/escrow/Escrow.kt and EscrowService.kt): the
 * same states, the same events, the same accounts and postings. 1,000 ETB, a 2% fee paid by the seller.
 */

type State =
  | 'DRAFT'
  | 'AWAITING_DEPOSIT'
  | 'FUNDED'
  | 'DELIVERED'
  | 'DISPUTED'
  | 'RELEASE_PENDING'
  | 'PAYOUT_IN_FLIGHT'
  | 'PAYOUT_UNKNOWN'
  | 'RELEASED'
  | 'REFUND_PENDING'
  | 'REFUND_IN_FLIGHT'
  | 'REFUND_UNKNOWN'
  | 'REFUNDED'
  | 'CANCELLED'
  | 'EXPIRED';

type Account = 'wallet' | 'buyer' | 'seller' | 'refund' | 'fees' | 'inFlight';
type Line = { account: Account; debit?: number; credit?: number };

const ACCOUNTS: { id: Account; code: string; label: string; normal: 'debit' | 'credit' }[] = [
  {
    id: 'wallet',
    code: 'asset:provider:telebirr',
    label: 'Money in the Telebirr wallet',
    normal: 'debit',
  },
  { id: 'buyer', code: 'liability:escrow:…:buyer', label: 'Held for the buyer', normal: 'credit' },
  {
    id: 'seller',
    code: 'liability:escrow:…:seller',
    label: 'Owed to the seller',
    normal: 'credit',
  },
  {
    id: 'refund',
    code: 'liability:escrow:…:refund',
    label: 'Owed back to the buyer',
    normal: 'credit',
  },
  { id: 'fees', code: 'revenue:fees:platform', label: 'Our fee', normal: 'credit' },
  {
    id: 'inFlight',
    code: 'clearing:payouts_in_flight',
    label: 'Payout sent, not yet proven',
    normal: 'credit',
  },
];

const DEPOSIT = 1000;
const FEE = 20;
const NET = DEPOSIT - FEE;

const release: Line[] = [
  { account: 'buyer', debit: DEPOSIT },
  { account: 'seller', credit: NET },
  { account: 'fees', credit: FEE },
];
const refund: Line[] = [
  { account: 'buyer', debit: DEPOSIT },
  { account: 'refund', credit: DEPOSIT },
];
const send = (owed: Account, amount: number): Line[] => [
  { account: owed, debit: amount },
  { account: 'inFlight', credit: amount },
];
const proven = (amount: number): Line[] => [
  { account: 'inFlight', debit: amount },
  { account: 'wallet', credit: amount },
];
const reverse = (owed: Account, amount: number): Line[] => [
  { account: 'inFlight', debit: amount },
  { account: owed, credit: amount },
];

interface Move {
  label: string;
  to: State;
  lines?: Line[];
  note?: string;
}

/** The moves a person, a timer or the payment phone can make from each state. */
function moves(state: State): Move[] {
  switch (state) {
    case 'DRAFT':
      return [
        {
          label: 'Both accept the terms',
          to: 'AWAITING_DEPOSIT',
          note: 'Terms and payout numbers are frozen now.',
        },
        { label: 'Cancel', to: 'CANCELLED' },
      ];
    case 'AWAITING_DEPOSIT':
      return [
        {
          label: 'Buyer pays 1,000 ETB; the receipt checks out',
          to: 'FUNDED',
          lines: [
            { account: 'wallet', debit: DEPOSIT },
            { account: 'buyer', credit: DEPOSIT },
          ],
          note: 'The money is ours to hold, and we owe every centime of it.',
        },
        { label: '24 hours pass with no payment', to: 'EXPIRED' },
        { label: 'Cancel', to: 'CANCELLED' },
      ];
    case 'FUNDED':
      return [
        {
          label: 'Seller marks it delivered',
          to: 'DELIVERED',
          note: 'The inspection window starts.',
        },
        { label: 'Buyer opens a dispute', to: 'DISPUTED' },
        { label: 'Both agree to a refund', to: 'REFUND_PENDING', lines: refund },
      ];
    case 'DELIVERED':
      return [
        { label: 'Buyer confirms it arrived', to: 'RELEASE_PENDING', lines: release },
        {
          label: 'The inspection window ends in silence',
          to: 'RELEASE_PENDING',
          lines: release,
          note: 'Silence releases: a seller is not held hostage by a buyer who stops answering.',
        },
        { label: 'Buyer opens a dispute', to: 'DISPUTED' },
      ];
    case 'DISPUTED':
      return [
        { label: 'An operator rules for the seller', to: 'RELEASE_PENDING', lines: release },
        { label: 'An operator rules for the buyer', to: 'REFUND_PENDING', lines: refund },
      ];
    case 'RELEASE_PENDING':
      return [
        {
          label: 'The payout goes to the payment phone',
          to: 'PAYOUT_IN_FLIGHT',
          lines: send('seller', NET),
          note: 'SUBMITTED is committed before the phone is told anything.',
        },
      ];
    case 'REFUND_PENDING':
      return [
        {
          label: 'The refund goes to the payment phone',
          to: 'REFUND_IN_FLIGHT',
          lines: send('refund', DEPOSIT),
        },
      ];
    case 'PAYOUT_IN_FLIGHT':
    case 'REFUND_IN_FLIGHT': {
      const r = state === 'REFUND_IN_FLIGHT';
      const amount = r ? DEPOSIT : NET;
      return [
        {
          label: 'The debit SMS proves it was paid',
          to: r ? 'REFUNDED' : 'RELEASED',
          lines: proven(amount),
          note: 'Paid on the bank’s word, re-parsed by the backend, never on the phone’s say-so.',
        },
        {
          label: 'The phone goes silent (airplane mode)',
          to: r ? 'REFUND_UNKNOWN' : 'PAYOUT_UNKNOWN',
          note: 'No ledger entry: the money is still “sent, not yet proven”, which is exactly what we know.',
        },
        {
          label: 'Telebirr refuses before dialling',
          to: r ? 'REFUND_PENDING' : 'RELEASE_PENDING',
          lines: reverse(r ? 'refund' : 'seller', amount),
          note: 'A failure we can prove: owed again, and safe to try later.',
        },
      ];
    }
    case 'PAYOUT_UNKNOWN':
    case 'REFUND_UNKNOWN': {
      const r = state === 'REFUND_UNKNOWN';
      const amount = r ? DEPOSIT : NET;
      return [
        {
          label: 'The debit SMS turns up after all',
          to: r ? 'REFUNDED' : 'RELEASED',
          lines: proven(amount),
        },
        {
          label: 'Two operators record evidence it never left',
          to: r ? 'REFUND_PENDING' : 'RELEASE_PENDING',
          lines: reverse(r ? 'refund' : 'seller', amount),
          note: 'One requests, a different one approves. The database refuses self-approval.',
        },
      ];
    }
    default:
      return [];
  }
}

const TERMINAL: State[] = ['RELEASED', 'REFUNDED', 'CANCELLED', 'EXPIRED'];
const etb = (n: number) => n.toLocaleString('en-US');

/** Step one deal through the states and watch the ledger. */
export const EscrowWalk: React.FC = () => {
  const [state, setState] = useState<State>('DRAFT');
  const [journal, setJournal] = useState<{ label: string; lines: Line[] }[]>([]);
  const [note, setNote] = useState(
    'Two strangers agree on a phone for 1,000 ETB. Pick what happens next.'
  );

  const balance = (id: Account) => {
    const normal = ACCOUNTS.find((a) => a.id === id)!.normal;
    return journal
      .flatMap((entry) => entry.lines)
      .filter((line) => line.account === id)
      .reduce(
        (sum, line) =>
          sum +
          ((normal === 'debit' ? (line.debit ?? 0) : (line.credit ?? 0)) -
            (normal === 'debit' ? (line.credit ?? 0) : (line.debit ?? 0))),
        0
      );
  };

  const apply = (move: Move) => {
    if (move.lines) setJournal((j) => [...j, { label: move.label, lines: move.lines! }]);
    setState(move.to);
    setNote(move.note ?? '');
  };

  const reset = () => {
    setState('DRAFT');
    setJournal([]);
    setNote('Two strangers agree on a phone for 1,000 ETB. Pick what happens next.');
  };

  const unknown = state === 'PAYOUT_UNKNOWN' || state === 'REFUND_UNKNOWN';
  const last = journal.at(-1);
  const debits = journal.flatMap((e) => e.lines).reduce((s, l) => s + (l.debit ?? 0), 0);
  const credits = journal.flatMap((e) => e.lines).reduce((s, l) => s + (l.credit ?? 0), 0);

  return (
    <div className="ew">
      <div className="ew-side">
        <p className="ew-state">
          <span className="ew-kicker">State</span>
          <code>{state}</code>
        </p>
        <div className="ew-moves" role="group" aria-label="What happens next">
          {moves(state).map((move) => (
            <button
              key={move.label}
              type="button"
              className="sv-button"
              onClick={() => apply(move)}
            >
              {move.label}
            </button>
          ))}
          {unknown && (
            <button type="button" className="sv-button" disabled aria-describedby="ew-why">
              Just send it again
            </button>
          )}
          {TERMINAL.includes(state) && (
            <button type="button" className="sv-button" onClick={reset}>
              Start a new deal
            </button>
          )}
        </div>
        {unknown && (
          <p id="ew-why" className="sv-hint">
            Never: if the first one went through, a second pays the seller twice. Only proof moves
            this payout.
          </p>
        )}
        <p className="sv-hint" aria-live="polite">
          {note}
        </p>
      </div>

      <div className="ew-ledger">
        <table>
          <caption className="visually-hidden">Ledger balances</caption>
          <thead>
            <tr>
              <th scope="col">Account</th>
              <th scope="col" className="ew-num">
                ETB
              </th>
            </tr>
          </thead>
          <tbody>
            {ACCOUNTS.map((account) => {
              const value = balance(account.id);
              const moved = last?.lines.some((l) => l.account === account.id);
              return (
                <tr key={account.id} className={moved ? 'ew-moved' : undefined}>
                  <th scope="row">
                    {account.label}
                    <code>{account.code}</code>
                  </th>
                  <td className="ew-num">{etb(value)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="sv-hint">
          {last ? (
            <>
              Last entry, “{last.label}”:{' '}
              {last.lines
                .map(
                  (l) =>
                    `${l.debit ? 'debit' : 'credit'} ${ACCOUNTS.find((a) => a.id === l.account)!.code} ${etb(l.debit ?? l.credit ?? 0)}`
                )
                .join(', ')}
              .
            </>
          ) : (
            'No money has moved, so the ledger is empty.'
          )}{' '}
          Debits {etb(debits)} = credits {etb(credits)}.
        </p>
      </div>
    </div>
  );
};
