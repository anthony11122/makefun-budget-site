// data.js — the sample household's books, as the site first opens.
// One household, one month (November 2026, kept to the 26th), every figure real and tied together: the
// category totals are the transactions added up, the savings account balance is the emergency fund's
// saved amount, and each goal's monthly contribution is one of the transfers on the 15th. A reader's own
// edits replace this through the store; this is only where a fresh visit starts.

export const HOUSEHOLD = {
  name: 'The Bennett Household',
  members: 'Maya, Tom, and two children, ages 9 and 6',
  monthName: 'November 2026',
  today: '2026-11-26',
  daysInMonth: 30,
};

export const ACCOUNTS = [
  { id: 'checking', name: 'Everyday Checking', balance: 2914.22 },
  { id: 'savings', name: 'Savings Account', balance: 9240.0 },
  { id: 'card', name: 'Everyday Credit Card', balance: -386.45 },
];

// The plan for the month, by category. Groups follow the 50/30/20 way of looking at a budget:
// what the household must spend, what it chooses to spend, and what it puts away or pays down.
export const CATEGORIES = [
  { id: 'housing', name: 'Housing', group: 'Needs', color: '#2f6b4f', planned: 1850 },
  { id: 'utilities', name: 'Utilities & phone', group: 'Needs', color: '#4f7fa8', planned: 340 },
  { id: 'groceries', name: 'Groceries', group: 'Needs', color: '#7fb069', planned: 820 },
  { id: 'transport', name: 'Transport', group: 'Needs', color: '#8a6faf', planned: 260 },
  { id: 'insurance', name: 'Insurance', group: 'Needs', color: '#5a7d7a', planned: 320 },
  { id: 'childcare', name: 'Childcare', group: 'Needs', color: '#d9a441', planned: 520 },
  { id: 'health', name: 'Health & fitness', group: 'Needs', color: '#b56576', planned: 110 },
  { id: 'dining', name: 'Dining out', group: 'Wants', color: '#c4672f', planned: 240 },
  { id: 'fun', name: 'Fun & streaming', group: 'Wants', color: '#dd6b4d', planned: 130 },
  { id: 'shopping', name: 'Shopping', group: 'Wants', color: '#6d8ea0', planned: 220 },
  { id: 'savings', name: 'Savings transfers', group: 'Savings & debt', color: '#38618c', planned: 850 },
  { id: 'loan', name: 'Student loan', group: 'Savings & debt', color: '#7a4f6d', planned: 214 },
];

export const INCOME_CATEGORY = { id: 'income', name: 'Income', group: 'Income', color: '#2f6b4f' };

// Every transaction of November 2026 to the 26th. Amounts are signed: money in is positive,
// money out is negative.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', text: "Harbor Clinic — Maya's pay", category: 'income', account: 'checking', amount: 2840.0 },
  { id: 't02', date: '2026-11-05', text: 'Savings account interest', category: 'income', account: 'savings', amount: 12.4 },
  { id: 't03', date: '2026-11-14', text: "Harbor Clinic — Maya's pay", category: 'income', account: 'checking', amount: 2840.0 },
  { id: 't04', date: '2026-11-15', text: "Fieldstone Studio — Tom's invoice 118", category: 'income', account: 'checking', amount: 940.0 },

  { id: 't05', date: '2026-11-01', text: 'Rent — Maple Court Apartments', category: 'housing', account: 'checking', amount: -1850.0 },

  { id: 't06', date: '2026-11-03', text: 'Brightpath Broadband', category: 'utilities', account: 'checking', amount: -79.99 },
  { id: 't07', date: '2026-11-09', text: 'City Power & Light', category: 'utilities', account: 'checking', amount: -96.2 },
  { id: 't08', date: '2026-11-12', text: 'Municipal Water', category: 'utilities', account: 'checking', amount: -54.1 },
  { id: 't09', date: '2026-11-18', text: 'Pine Mobile — two lines', category: 'utilities', account: 'checking', amount: -68.0 },
  { id: 't10', date: '2026-11-19', text: 'Northgate Gas', category: 'utilities', account: 'checking', amount: -38.4 },

  { id: 't11', date: '2026-11-02', text: 'Juniper Market', category: 'groceries', account: 'card', amount: -142.18 },
  { id: 't12', date: '2026-11-06', text: "Saturday farmers' market", category: 'groceries', account: 'checking', amount: -46.3 },
  { id: 't13', date: '2026-11-09', text: 'Juniper Market', category: 'groceries', account: 'card', amount: -96.44 },
  { id: 't14', date: '2026-11-13', text: 'Bulk Barn Pantry', category: 'groceries', account: 'card', amount: -121.37 },
  { id: 't15', date: '2026-11-16', text: 'Juniper Market', category: 'groceries', account: 'checking', amount: -88.2 },
  { id: 't16', date: '2026-11-20', text: 'The Green Grocer', category: 'groceries', account: 'card', amount: -73.55 },
  { id: 't17', date: '2026-11-23', text: 'Juniper Market', category: 'groceries', account: 'card', amount: -154.62 },

  { id: 't18', date: '2026-11-04', text: 'City Transit — two monthly passes', category: 'transport', account: 'checking', amount: -120.0 },
  { id: 't19', date: '2026-11-08', text: 'Fuel — Corner Garage', category: 'transport', account: 'card', amount: -52.3 },
  { id: 't20', date: '2026-11-17', text: 'Fuel — Corner Garage', category: 'transport', account: 'card', amount: -48.75 },
  { id: 't21', date: '2026-11-21', text: 'Park & Ride parking', category: 'transport', account: 'checking', amount: -18.0 },

  { id: 't22', date: '2026-11-01', text: 'Harbor Health — family premium', category: 'insurance', account: 'checking', amount: -162.0 },
  { id: 't23', date: '2026-11-15', text: 'Sentinel Auto — premium', category: 'insurance', account: 'checking', amount: -148.5 },

  { id: 't24', date: '2026-11-04', text: 'Sunshine After-School Club', category: 'childcare', account: 'checking', amount: -480.0 },

  { id: 't25', date: '2026-11-07', text: 'Noodle House — family dinner', category: 'dining', account: 'card', amount: -68.4 },
  { id: 't26', date: '2026-11-12', text: 'Café Lumen — lunch with Priya', category: 'dining', account: 'card', amount: -24.6 },
  { id: 't27', date: '2026-11-19', text: 'Pizza Forge — Friday night', category: 'dining', account: 'card', amount: -52.35 },
  { id: 't28', date: '2026-11-24', text: 'Sushi Go — date night', category: 'dining', account: 'card', amount: -74.0 },

  { id: 't29', date: '2026-11-02', text: 'Streamly — subscription', category: 'fun', account: 'card', amount: -15.99 },
  { id: 't30', date: '2026-11-10', text: 'Cineplex — family matinee', category: 'fun', account: 'card', amount: -42.0 },
  { id: 't31', date: '2026-11-18', text: 'PixelPlay — one game', category: 'fun', account: 'card', amount: -29.99 },
  { id: 't32', date: '2026-11-22', text: 'MusicBox — subscription', category: 'fun', account: 'card', amount: -11.99 },

  { id: 't33', date: '2026-11-11', text: "Hartwell's — winter coats for the kids", category: 'shopping', account: 'card', amount: -124.5 },
  { id: 't34', date: '2026-11-21', text: 'Home & Co — storage boxes', category: 'shopping', account: 'card', amount: -56.2 },

  { id: 't35', date: '2026-11-13', text: 'Corner Pharmacy', category: 'health', account: 'card', amount: -23.6 },
  { id: 't36', date: '2026-11-20', text: "Ironworks Gym — Tom's membership", category: 'health', account: 'checking', amount: -45.0 },
  { id: 't37', date: '2026-11-25', text: 'Bright Smiles Dental — check-up copay', category: 'health', account: 'card', amount: -40.0 },

  { id: 't38', date: '2026-11-15', text: 'Transfer to Emergency Fund', category: 'savings', account: 'checking', amount: -400.0 },
  { id: 't39', date: '2026-11-15', text: 'Transfer to Coast Trip Fund', category: 'savings', account: 'checking', amount: -200.0 },
  { id: 't40', date: '2026-11-15', text: 'Transfer to Holiday Gifts Fund', category: 'savings', account: 'checking', amount: -150.0 },
  { id: 't41', date: '2026-11-15', text: 'Transfer to Washing Machine Fund', category: 'savings', account: 'checking', amount: -100.0 },
];

// The recurring bills, in the order they fall due. `paid` is this month's state as the books open;
// the student loan, due on the 28th, is the one still to go out.
export const BILLS = [
  { id: 'b01', name: 'Rent — Maple Court Apartments', category: 'housing', amount: 1850.0, dueDay: 1, autopay: true, paid: true },
  { id: 'b02', name: 'Harbor Health — family premium', category: 'insurance', amount: 162.0, dueDay: 1, autopay: true, paid: true },
  { id: 'b03', name: 'Streamly — subscription', category: 'fun', amount: 15.99, dueDay: 2, autopay: true, paid: true },
  { id: 'b04', name: 'Brightpath Broadband', category: 'utilities', amount: 79.99, dueDay: 3, autopay: true, paid: true },
  { id: 'b05', name: 'Sunshine After-School Club', category: 'childcare', amount: 480.0, dueDay: 4, autopay: false, paid: true },
  { id: 'b06', name: 'City Power & Light', category: 'utilities', amount: 96.2, dueDay: 9, autopay: true, paid: true, note: 'Varies with use' },
  { id: 'b07', name: 'Municipal Water', category: 'utilities', amount: 54.1, dueDay: 12, autopay: true, paid: true },
  { id: 'b08', name: 'Sentinel Auto — premium', category: 'insurance', amount: 148.5, dueDay: 15, autopay: true, paid: true },
  { id: 'b09', name: 'Pine Mobile — two lines', category: 'utilities', amount: 68.0, dueDay: 18, autopay: true, paid: true },
  { id: 'b10', name: 'Ironworks Gym', category: 'health', amount: 45.0, dueDay: 20, autopay: true, paid: true },
  { id: 'b11', name: 'Federal student loan', category: 'loan', amount: 214.0, dueDay: 28, autopay: true, paid: false },
];

// What the household is saving towards. `monthly` is the standing transfer on the 15th; the goals page
// works out the finish date from it, and lets a reader try a different amount.
export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 15000, saved: 9240, monthly: 400, color: '#2f6b4f', note: 'Six months of essentials, kept in the savings account where it can be reached in a day.' },
  { id: 'g2', name: 'A week on the coast', target: 3200, saved: 1860, monthly: 200, color: '#4f7fa8', note: 'A cabin near the water next summer, paid for before anyone packs a bag.' },
  { id: 'g3', name: 'Holiday gifts', target: 800, saved: 735, monthly: 150, color: '#c4672f', note: 'December without a credit-card bill in January. Nearly there.' },
  { id: 'g4', name: 'Washing machine', target: 900, saved: 640, monthly: 100, color: '#8a6faf', note: 'The current one is eleven years old and getting loud. A sinking fund, not an emergency.' },
];

// October 2026, closed and summarised: what each category spent, and the month's income. The insights
// page sets November against it.
export const LAST_MONTH = {
  name: 'October 2026',
  income: 6490.0,
  spent: {
    housing: 1850.0, utilities: 301.44, groceries: 768.9, transport: 244.18, insurance: 310.5,
    childcare: 480.0, health: 71.25, dining: 262.75, fun: 88.3, shopping: 143.6, savings: 850.0, loan: 214.0,
  },
};
