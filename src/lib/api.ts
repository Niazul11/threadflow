import {
  Buyer,
  Order,
  Style,
  Sample,
  TACalendarEvent,
  ProductionLine,
  CuttingReport,
  SewingDailyEntry,
  QCInspection,
  FabricStockItem,
  TrimStockItem,
  Shipment,
  Employee,
  AttendanceRecord,
  PayrollEntry,
  AuditLog,
  DelayRiskPrediction,
  User,
} from '../types';

const getHeaders = () => {
  const token = localStorage.getItem('threadflow_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const loginUser = async (email: string, password?: string): Promise<{ token: string; user: User }> => {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: password || 'password123' }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Login failed');
  }
  const data = await res.json();
  if (data.token) {
    localStorage.setItem('threadflow_token', data.token);
  }
  return data;
};

export const fetchCurrentUser = async (): Promise<User | null> => {
  const token = localStorage.getItem('threadflow_token');
  if (!token) return null;
  const res = await fetch('/api/auth/me', {
    headers: getHeaders(),
  });
  if (!res.ok) {
    localStorage.removeItem('threadflow_token');
    return null;
  }
  return res.json();
};

export const logoutUser = () => {
  localStorage.removeItem('threadflow_token');
};

async function safeFetchArray<T>(url: string, init?: RequestInit): Promise<T[]> {
  try {
    const res = await fetch(url, init);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error(`Fetch error for ${url}:`, err);
    return [];
  }
}

export const fetchUsers = async (): Promise<User[]> => {
  return safeFetchArray<User>('/api/users', { headers: getHeaders() });
};

export const fetchBuyers = async (): Promise<Buyer[]> => {
  return safeFetchArray<Buyer>('/api/buyers', { headers: getHeaders() });
};

export const createBuyer = async (buyer: Partial<Buyer>): Promise<Buyer> => {
  const res = await fetch('/api/buyers', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(buyer),
  });
  return res.json();
};

export const fetchOrders = async (buyerId?: string, status?: string): Promise<Order[]> => {
  let url = '/api/orders';
  const params = new URLSearchParams();
  if (buyerId) params.append('buyerId', buyerId);
  if (status) params.append('status', status);
  if (params.toString()) url += `?${params.toString()}`;

  return safeFetchArray<Order>(url, { headers: getHeaders() });
};

export const createOrder = async (order: Partial<Order>): Promise<Order> => {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(order),
  });
  return res.json();
};

export const updateOrder = async (id: string, updates: Partial<Order>): Promise<Order> => {
  const res = await fetch(`/api/orders/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(updates),
  });
  return res.json();
};

export const fetchStyles = async (): Promise<Style[]> => {
  return safeFetchArray<Style>('/api/styles', { headers: getHeaders() });
};

export const createStyle = async (style: Partial<Style>): Promise<Style> => {
  const res = await fetch('/api/styles', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(style),
  });
  return res.json();
};

export const fetchSamples = async (): Promise<Sample[]> => {
  return safeFetchArray<Sample>('/api/samples', { headers: getHeaders() });
};

export const createSample = async (sample: Partial<Sample>): Promise<Sample> => {
  const res = await fetch('/api/samples', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(sample),
  });
  return res.json();
};

export const addSampleComment = async (
  sampleId: string,
  text: string,
  authorName: string,
  authorRole: string,
  statusUpdate?: string
): Promise<Sample> => {
  const res = await fetch(`/api/samples/${sampleId}/comments`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ text, authorName, authorRole, statusUpdate }),
  });
  return res.json();
};

export const fetchTACalendar = async (): Promise<TACalendarEvent[]> => {
  return safeFetchArray<TACalendarEvent>('/api/ta-events', { headers: getHeaders() });
};

export const updateTAEvent = async (id: string, updates: Partial<TACalendarEvent>): Promise<TACalendarEvent> => {
  const res = await fetch(`/api/ta-events/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(updates),
  });
  return res.json();
};

export const fetchLines = async (): Promise<ProductionLine[]> => {
  return safeFetchArray<ProductionLine>('/api/lines', { headers: getHeaders() });
};

export const fetchCuttingReports = async (): Promise<CuttingReport[]> => {
  return safeFetchArray<CuttingReport>('/api/cutting', { headers: getHeaders() });
};

export const createCuttingReport = async (report: Partial<CuttingReport>): Promise<CuttingReport> => {
  const res = await fetch('/api/cutting', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(report),
  });
  return res.json();
};

export const fetchSewingEntries = async (): Promise<SewingDailyEntry[]> => {
  return safeFetchArray<SewingDailyEntry>('/api/sewing', { headers: getHeaders() });
};

export const createSewingEntry = async (entry: Partial<SewingDailyEntry>): Promise<SewingDailyEntry> => {
  const res = await fetch('/api/sewing', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(entry),
  });
  return res.json();
};

export const fetchQCInspections = async (): Promise<QCInspection[]> => {
  return safeFetchArray<QCInspection>('/api/qc', { headers: getHeaders() });
};

export const createQCInspection = async (qc: Partial<QCInspection>): Promise<QCInspection> => {
  const res = await fetch('/api/qc', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(qc),
  });
  return res.json();
};

export const fetchFabricStock = async (): Promise<FabricStockItem[]> => {
  return safeFetchArray<FabricStockItem>('/api/inventory/fabric', { headers: getHeaders() });
};

export const fetchTrimStock = async (): Promise<TrimStockItem[]> => {
  return safeFetchArray<TrimStockItem>('/api/inventory/trims', { headers: getHeaders() });
};

export const fetchShipments = async (): Promise<Shipment[]> => {
  return safeFetchArray<Shipment>('/api/shipments', { headers: getHeaders() });
};

export const createShipment = async (shipment: Partial<Shipment>): Promise<Shipment> => {
  const res = await fetch('/api/shipments', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(shipment),
  });
  return res.json();
};

export const fetchEmployees = async (): Promise<Employee[]> => {
  return safeFetchArray<Employee>('/api/employees', { headers: getHeaders() });
};

export const fetchAttendance = async (): Promise<AttendanceRecord[]> => {
  return safeFetchArray<AttendanceRecord>('/api/attendance', { headers: getHeaders() });
};

export const createAttendance = async (rec: Partial<AttendanceRecord>): Promise<AttendanceRecord> => {
  const res = await fetch('/api/attendance', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(rec),
  });
  return res.json();
};

export const fetchPayroll = async (): Promise<PayrollEntry[]> => {
  return safeFetchArray<PayrollEntry>('/api/payroll', { headers: getHeaders() });
};

export const fetchAuditLogs = async (): Promise<AuditLog[]> => {
  return safeFetchArray<AuditLog>('/api/audit-logs', { headers: getHeaders() });
};

export const predictDelayRisk = async (poNumber: string): Promise<DelayRiskPrediction> => {
  const res = await fetch('/api/predict-delay-risk', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ poNumber }),
  });
  return res.json();
};

export const askAiAssistant = async (question: string, userRole: string): Promise<{ answer: string }> => {
  const res = await fetch('/api/ai-assistant', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ question, userRole }),
  });
  return res.json();
};
