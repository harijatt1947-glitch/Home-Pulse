// Everything a visitor can change during the demo starts from here.
export const DEMO_USERS = {
  buyer: { name: 'Ayesha Malik', email: 'ayesha@example.com', phone: '+92 300 0000001', title: 'Buyer' },
  agent: { name: 'Ahmed Khan', email: 'ahmed@example.com', phone: '+92 300 0000002', title: 'Real Estate Agent' },
  admin: { name: 'Areeba Rahman', email: 'admin@homepulse.pk', phone: '', title: 'Administrator' },
};

export const INITIAL_STATE = {
  role: 'guest',
  favourites: ['HP-00128', 'HP-00129', 'HP-00130'],
  savedSearches: [
    { id: 's1', name: 'Family homes in DHA', kind: 'Drawn area', summary: 'Lahore · For sale · House · 4+ beds', alerts: true, frequency: 'Immediately', matches: 12, query: 'city=lahore&area=dha6&purpose=sale&type=house&beds=4' },
    { id: 's2', name: 'Apartments near Gulberg', kind: 'Radius search', summary: '3 km radius · For rent · Apartment', alerts: true, frequency: 'Daily digest', matches: 3, query: 'city=lahore&area=gulberg&purpose=rent&type=apartment&radius=3' },
  ],
  inquiries: [
    { id: 'q1', listingId: 'HP-00128', name: 'Ayesha Malik', email: 'ayesha@example.com', phone: '+92 300 0000001', date: 'Today · 10:42', status: 'New', message: 'Hello, I am interested in this property. Is it available for a viewing this weekend?', note: '', mine: true },
    { id: 'q2', listingId: 'HP-00129', name: 'Hassan Ali', email: 'hassan@example.com', phone: '', date: 'Yesterday', status: 'Contacted', message: 'Could you share the monthly maintenance charges?', note: '', mine: false },
    { id: 'q3', listingId: 'HP-00131', name: 'Sara Ahmed', email: 'sara.ahmed@example.com', phone: '', date: '18 Nov', status: 'Responded', message: 'Is the rent negotiable for a two-year lease?', note: '', mine: false },
    { id: 'q4', listingId: 'HP-00130', name: 'Ayesha Malik', email: 'ayesha@example.com', phone: '+92 300 0000001', date: '16 Nov', status: 'Responded', message: 'Please share more details about the plot size and possession.', note: '', mine: true },
  ],
  notifications: {
    buyer: [
      { id: 'n1', icon: 'bell', title: '12 new homes match “Family homes in DHA”', body: 'View the newest properties in your saved area.', time: '10 min ago', read: false, to: '/buyer/searches' },
      { id: 'n2', icon: 'heart', title: 'A saved property changed status', body: 'Modern Family House is still available for sale.', time: 'Yesterday', read: false, to: '/property/HP-00128' },
      { id: 'n3', icon: 'check', title: 'Your email is verified', body: 'You can now save searches and send inquiries.', time: '2 days ago', read: false, to: '/buyer/account' },
    ],
    agent: [
      { id: 'a1', icon: 'bell', title: 'New inquiry on Modern Family House', body: 'Ayesha Malik asked about a weekend viewing.', time: '1 hour ago', read: false, to: '/agent/inquiries' },
      { id: 'a2', icon: 'clock', title: 'Two listings expire soon', body: 'Renew them to keep them visible on the map.', time: 'Yesterday', read: false, to: '/agent/listings' },
      { id: 'a3', icon: 'check', title: 'Listing approved', body: 'Calm Courtyard Residence is now live.', time: '3 days ago', read: true, to: '/agent/listings' },
    ],
  },
  applications: [
    { id: 'AG-1042', name: 'Hamza Qureshi', type: 'Agent', email: 'hamza@premier.pk', date: '26 Jun, 10:42 AM', status: 'Pending', resubmitted: true, cnic: '35202-1234567-3' },
    { id: 'AG-1043', name: 'Sana Javed', type: 'Owner', email: 'sana.j@example.com', date: '26 Jun, 09:18 AM', status: 'Pending', cnic: '35201-7654321-2' },
    { id: 'AG-1041', name: 'Ali Raza', type: 'Agent', email: 'ali@urbanhomes.pk', date: '25 Jun, 04:31 PM', status: 'Verified', cnic: '37405-1111111-1' },
    { id: 'AG-1040', name: 'Nadia Khan', type: 'Agent', email: 'nadia@elevate.pk', date: '25 Jun, 01:05 PM', status: 'Rejected', cnic: '42101-2222222-4' },
    { id: 'AG-1039', name: 'Usman Malik', type: 'Owner', email: 'usman.m@example.com', date: '24 Jun, 03:47 PM', status: 'Verified', cnic: '33100-3333333-5' },
  ],
  users: [
    { id: 'u1', name: 'Mariam Hassan', email: 'mariam.h@example.com', type: 'Buyer', verification: '—', status: 'Active' },
    { id: 'u2', name: 'Hamza Qureshi', email: 'hamza@premier.pk', type: 'Agent', verification: 'Pending', status: 'Active' },
    { id: 'u3', name: 'Ali Raza', email: 'ali@urbanhomes.pk', type: 'Agent', verification: 'Verified', status: 'Active' },
    { id: 'u4', name: 'Fahad Noor', email: 'fahad.n@example.com', type: 'Owner', verification: 'Verified', status: 'Suspended' },
    { id: 'u5', name: 'Iqra Ashraf', email: 'iqra.a@example.com', type: 'Buyer', verification: '—', status: 'Blocked' },
    { id: 'u6', name: 'Ahmed Khan', email: 'ahmed@example.com', type: 'Agent', verification: 'Verified', status: 'Active', ownerId: 'ahmed' },
    { id: 'u7', name: 'Ayesha Malik', email: 'ayesha@example.com', type: 'Buyer', verification: '—', status: 'Active' },
    { id: 'u8', name: 'Sara Siddiqui', email: 'sara@urbankeys.pk', type: 'Agent', verification: 'Verified', status: 'Active', ownerId: 'sara' },
    { id: 'u9', name: 'Tariq Mehmood', email: 'tariq@primeestate.pk', type: 'Agent', verification: 'Verified', status: 'Active', ownerId: 'tariq' },
  ],
  reports: [
    { id: 'RPT-2084', listingId: 'HP-00132', by: 'Adeel Hassan', reason: 'Incorrect information', detail: 'The property details appear to be inaccurate and differ from the information shared by the agent.', status: 'Pending' },
    { id: 'RPT-2083', listingId: 'HP-00133', by: 'Hira Tariq', reason: 'Property no longer available', detail: 'The agent told me it was rented out last week.', status: 'Under Review' },
    { id: 'RPT-2082', listingId: 'HP-00131', by: 'Bilal Ahmed', reason: 'Duplicate property', detail: 'The same home appears twice with different prices.', status: 'Pending' },
    { id: 'RPT-2081', listingId: 'HP-00129', by: 'Amna Saeed', reason: 'Fake listing', detail: 'Photos look copied from another website.', status: 'Resolved' },
    { id: 'RPT-2080', listingId: 'HP-00130', by: 'Omer Khan', reason: 'Other', detail: 'Contact number did not answer.', status: 'Dismissed' },
  ],
  audit: [
    { id: 'l1', admin: 'Areeba Rahman', action: 'Agent Approved', target: 'Application', targetId: 'AG-1041', note: 'Ali Raza verified', time: '26 Jun, 09:58 AM' },
    { id: 'l2', admin: 'Usman Shah', action: 'Document Viewed', target: 'Application', targetId: 'AG-1042', note: 'CNIC front viewed', time: '26 Jun, 09:44 AM' },
    { id: 'l3', admin: 'Areeba Rahman', action: 'Listing Approved', target: 'Listing', targetId: 'HP-00130', note: 'Calm Courtyard Residence', time: '26 Jun, 09:32 AM' },
    { id: 'l4', admin: 'Usman Shah', action: 'Report Resolved', target: 'Report', targetId: 'RPT-2081', note: 'Resolution note added', time: '25 Jun, 05:18 PM' },
    { id: 'l5', admin: 'Areeba Rahman', action: 'Cluster Configuration Updated', target: 'Configuration', targetId: 'CFG-001', note: 'Radius changed: 50 → 60 px', time: '18 Jun, 04:26 PM', before: 'Cluster radius: 50 px', after: 'Cluster radius: 60 px' },
  ],
  config: {
    radius: 60,
    minPoints: 3,
    validity: 60,
    bands: { sale: [15000000, 45000000, 120000000], rent: [50000, 100000, 250000] },
    updatedBy: 'Areeba Rahman',
    updatedAt: '18 Jun, 04:26 PM',
  },
  signup: null,
  profiles: {},
  prefs: {},
  listingPatches: {},
  addedListings: [],
  addedAreas: [],
  areaPatches: {},
};
