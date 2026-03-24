import { http, HttpResponse } from 'msw';
import { setupWorker } from 'msw/browser';
import { User, Team, Log } from '../types';

// ==================== MOCK DE LEADS (COM store e teamId) ====================
const mockLeads = [
  {
    id: '1',
    name: 'Empresa Alpha',
    email: 'contato@alpha.com',
    phone: '(11) 99999-1111',
    status: 'novo',
    importance: 'alta',
    origin: 'Site',
    store: 'loja1',
    assignedTo: '1',
    teamId: '1',
    createdAt: '2025-03-10T10:00:00Z',
    updatedAt: '2025-03-10T10:00:00Z',
  },
  {
    id: '2',
    name: 'Beta Corp',
    email: 'vendas@beta.com',
    phone: '(21) 98888-2222',
    status: 'contatado',
    importance: 'media',
    origin: 'Indicação',
    store: 'loja1',
    assignedTo: '1',
    teamId: '1',
    createdAt: '2025-03-12T14:30:00Z',
    updatedAt: '2025-03-13T09:15:00Z',
  },
  {
    id: '3',
    name: 'Gama Ltda',
    email: 'financeiro@gama.com',
    phone: '(31) 97777-3333',
    status: 'qualificado',
    importance: 'alta',
    origin: 'Google Ads',
    store: 'loja2',
    assignedTo: '3',
    teamId: '2',
    createdAt: '2025-03-05T08:20:00Z',
    updatedAt: '2025-03-14T11:40:00Z',
  },
  {
    id: '4',
    name: 'Delta SA',
    email: 'comercial@delta.com',
    phone: '(41) 96666-4444',
    status: 'perdido',
    importance: 'baixa',
    origin: 'Facebook',
    store: 'loja2',
    assignedTo: '2',
    teamId: '1',
    createdAt: '2025-02-28T16:45:00Z',
    updatedAt: '2025-03-09T12:00:00Z',
  },
  {
    id: '5',
    name: 'Omega Tech',
    email: 'propostas@omega.com',
    phone: '(51) 95555-5555',
    status: 'ganho',
    importance: 'alta',
    origin: 'Evento',
    store: 'loja3',
    assignedTo: '1',
    teamId: '1',
    createdAt: '2025-03-01T09:00:00Z',
    updatedAt: '2025-03-15T17:30:00Z',
  },
  {
    id: '6',
    name: 'Sigma Solutions',
    email: 'contato@sigma.com',
    phone: '(61) 94444-6666',
    status: 'novo',
    importance: 'media',
    origin: 'LinkedIn',
    store: 'loja1',
    assignedTo: '2',
    teamId: '1',
    createdAt: '2025-03-16T11:20:00Z',
    updatedAt: '2025-03-16T11:20:00Z',
  },
  {
    id: '7',
    name: 'Theta Industria',
    email: 'vendas@theta.com',
    phone: '(71) 93333-7777',
    status: 'contatado',
    importance: 'alta',
    origin: 'Google Ads',
    store: 'loja2',
    assignedTo: '1',
    teamId: '1',
    createdAt: '2025-03-14T13:45:00Z',
    updatedAt: '2025-03-15T10:30:00Z',
  },
  {
    id: '8',
    name: 'Labs Digital',
    email: 'contato@labs.com',
    phone: '(81) 92222-8888',
    status: 'qualificado',
    importance: 'baixa',
    origin: 'Site',
    store: 'loja3',
    assignedTo: '3',
    teamId: '2',
    createdAt: '2025-03-13T09:15:00Z',
    updatedAt: '2025-03-14T16:20:00Z',
  },
  {
    id: '9',
    name: 'Tech Solutions',
    email: 'comercial@tech.com',
    phone: '(91) 91111-9999',
    status: 'novo',
    importance: 'alta',
    origin: 'Indicação',
    store: 'loja1',
    assignedTo: '2',
    teamId: '1',
    createdAt: '2025-03-15T14:30:00Z',
    updatedAt: '2025-03-15T14:30:00Z',
  },
  {
    id: '10',
    name: 'Inova Sistemas',
    email: 'propostas@inova.com',
    phone: '(31) 90000-1111',
    status: 'perdido',
    importance: 'media',
    origin: 'Facebook',
    store: 'loja2',
    assignedTo: '1',
    teamId: '1',
    createdAt: '2025-03-08T10:00:00Z',
    updatedAt: '2025-03-12T17:45:00Z',
  },
  {
    id: '11',
    name: 'Nexus Corp',
    email: 'contato@nexus.com',
    phone: '(11) 98888-3333',
    status: 'novo',
    importance: 'baixa',
    origin: 'Site',
    store: 'loja3',
    assignedTo: '3',
    teamId: '2',
    createdAt: '2025-03-16T16:00:00Z',
    updatedAt: '2025-03-16T16:00:00Z',
  },
  {
    id: '12',
    name: 'Prime Solutions',
    email: 'vendas@prime.com',
    phone: '(21) 97777-4444',
    status: 'contatado',
    importance: 'alta',
    origin: 'Google Ads',
    store: 'loja2',
    assignedTo: '1',
    teamId: '1',
    createdAt: '2025-03-15T11:30:00Z',
    updatedAt: '2025-03-16T09:15:00Z',
  },
];

// ==================== MOCK DE NEGOCIAÇÕES ====================
type MockNegotiation = {
  id: string;
  leadId: string;
  userId: string;
  content: string;
  type: 'comentário' | 'proposta' | 'contato';
  status: 'ativa' | 'encerrada';
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
  closedReason?: string;
};

let mockNegotiations: MockNegotiation[] = [
  { 
    id: '1', 
    leadId: '1', 
    userId: '1', 
    content: 'Primeiro contato feito por email. Cliente demonstrou interesse em saber mais sobre nossos serviços.', 
    type: 'comentário',
    status: 'encerrada',
    createdAt: '2025-03-10T11:00:00Z',
    updatedAt: '2025-03-10T11:00:00Z',
    closedAt: '2025-03-11T09:00:00Z',
    closedReason: 'Lead qualificado'
  },
  { 
    id: '2', 
    leadId: '1', 
    userId: '1', 
    content: 'Enviada proposta comercial com desconto de 10% para fechamento trimestral.', 
    type: 'proposta',
    status: 'encerrada',
    createdAt: '2025-03-11T09:30:00Z',
    updatedAt: '2025-03-11T09:30:00Z',
    closedAt: '2025-03-12T14:00:00Z',
    closedReason: 'Aguardando resposta'
  },
  { 
    id: '3', 
    leadId: '1', 
    userId: '2', 
    content: 'Cliente pediu alterações na proposta. Ajustes enviados.', 
    type: 'comentário',
    status: 'ativa',
    createdAt: '2025-03-12T14:15:00Z',
    updatedAt: '2025-03-12T14:15:00Z'
  },
  { 
    id: '4', 
    leadId: '3', 
    userId: '3', 
    content: 'Demonstração agendada para próxima terça-feira às 14h.', 
    type: 'contato',
    status: 'encerrada',
    createdAt: '2025-03-06T14:00:00Z',
    updatedAt: '2025-03-06T14:00:00Z',
    closedAt: '2025-03-07T10:00:00Z'
  },
  { 
    id: '5', 
    leadId: '3', 
    userId: '3', 
    content: 'Demonstração realizada. Cliente muito interessado no módulo de relatórios.', 
    type: 'comentário',
    status: 'encerrada',
    createdAt: '2025-03-07T15:30:00Z',
    updatedAt: '2025-03-07T15:30:00Z'
  },
  { 
    id: '6', 
    leadId: '3', 
    userId: '1', 
    content: 'Enviada proposta personalizada com foco em relatórios automatizados.', 
    type: 'proposta',
    status: 'ativa',
    createdAt: '2025-03-08T10:45:00Z',
    updatedAt: '2025-03-08T10:45:00Z'
  },
  { 
    id: '7', 
    leadId: '5', 
    userId: '1', 
    content: 'Lead qualificado. Passar para negociação comercial.', 
    type: 'comentário',
    status: 'encerrada',
    createdAt: '2025-03-02T09:00:00Z',
    updatedAt: '2025-03-02T09:00:00Z'
  },
  { 
    id: '8', 
    leadId: '5', 
    userId: '1', 
    content: 'Contrato assinado! Cliente optou pelo plano anual.', 
    type: 'comentário',
    status: 'encerrada',
    createdAt: '2025-03-15T17:30:00Z',
    updatedAt: '2025-03-15T17:30:00Z'
  },
];

// ==================== MOCK DE USUÁRIOS ====================
const mockUsers: User[] = [
  {
    id: '1',
    name: 'João Silva',
    email: 'joao.silva@email.com',
    role: 'atendente',
    teamId: '1',
    active: true,
    createdAt: '2025-01-15T10:00:00Z',
    updatedAt: '2025-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Maria Santos',
    email: 'maria.santos@email.com',
    role: 'atendente',
    teamId: '1',
    active: true,
    createdAt: '2025-01-20T14:30:00Z',
    updatedAt: '2025-01-20T14:30:00Z',
  },
  {
    id: '3',
    name: 'Pedro Oliveira',
    email: 'pedro.oliveira@email.com',
    role: 'atendente',
    teamId: '2',
    active: true,
    createdAt: '2025-02-01T09:15:00Z',
    updatedAt: '2025-02-01T09:15:00Z',
  },
  {
    id: '4',
    name: 'Ana Costa',
    email: 'ana.costa@email.com',
    role: 'gerente',
    teamId: '1',
    active: true,
    createdAt: '2025-01-10T11:00:00Z',
    updatedAt: '2025-01-10T11:00:00Z',
  },
  {
    id: '5',
    name: 'Carlos Souza',
    email: 'carlos.souza@email.com',
    role: 'gerente',
    teamId: '2',
    active: true,
    createdAt: '2025-01-12T16:45:00Z',
    updatedAt: '2025-01-12T16:45:00Z',
  },
  {
    id: '6',
    name: 'Admin User',
    email: 'admin@email.com',
    role: 'admin',
    teamId: undefined,
    active: true,
    createdAt: '2025-01-01T08:00:00Z',
    updatedAt: '2025-01-01T08:00:00Z',
  },
  {
    id: '7',
    name: 'Atendente Teste',
    email: 'atendente@email.com',
    role: 'atendente',
    teamId: '1',
    active: true,
    createdAt: '2025-01-15T10:00:00Z',
    updatedAt: '2025-01-15T10:00:00Z',
  },
  {
    id: '8',
    name: 'Gerente Teste',
    email: 'gerente@email.com',
    role: 'gerente',
    teamId: '2',
    active: true,
    createdAt: '2025-01-10T11:00:00Z',
    updatedAt: '2025-01-10T11:00:00Z',
  },
];

// ==================== MOCK DE EQUIPES ====================
const mockTeams: Team[] = [
  {
    id: '1',
    name: 'Vendas Centro',
    description: 'Equipe responsável pela loja do centro',
    managerId: '4',
    managerName: 'Ana Costa',
    members: ['1', '2', '7'],
    memberCount: 3,
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Vendas Norte',
    description: 'Equipe responsável pela loja norte',
    managerId: '5',
    managerName: 'Carlos Souza',
    members: ['3', '8'],
    memberCount: 2,
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
];

// ==================== MOCK DE LOGS ====================
const generateMockLogs = (): Log[] => {
  const actions: Log['action'][] = ['login', 'logout', 'create', 'update', 'delete'];
  const entityTypes: Log['entityType'][] = ['user', 'team', 'lead', 'negotiation', 'client'];
  const users = mockUsers;
  const logs: Log[] = [];

  for (let i = 0; i < 200; i++) {
    const user = users[Math.floor(Math.random() * users.length)];
    const action = actions[Math.floor(Math.random() * actions.length)];
    const entityType = entityTypes[Math.floor(Math.random() * entityTypes.length)];
    const daysAgo = Math.floor(Math.random() * 30);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    
    let entityName = '';
    let details = '';
    
    switch (action) {
      case 'login':
        details = `Usuário realizou login no sistema`;
        break;
      case 'logout':
        details = `Usuário realizou logout`;
        break;
      case 'create':
        entityName = `${entityType} criado`;
        details = `Criou um novo ${entityType}`;
        break;
      case 'update':
        entityName = `${entityType} atualizado`;
        details = `Atualizou informações do ${entityType}`;
        break;
      case 'delete':
        entityName = `${entityType} removido`;
        details = `Removeu um ${entityType} do sistema`;
        break;
    }

    logs.push({
      id: (i + 1).toString(),
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      action,
      entityType,
      entityId: Math.floor(Math.random() * 100).toString(),
      entityName,
      details,
      ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      createdAt: date.toISOString(),
    });
  }

  return logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

let mockLogs: Log[] = generateMockLogs();

// ==================== HANDLERS ====================
export const handlers = [
  // ========== AUTH ==========
  http.post('/api/auth/login', async ({ request }) => {
    const { email, password } = await request.json() as { email: string; password: string };
    
    if (password !== '123456') {
      return HttpResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }
    
    const user = mockUsers.find(u => u.email === email);
    if (!user) {
      return HttpResponse.json({ message: 'User not found' }, { status: 404 });
    }
    
    return HttpResponse.json({
      user,
      token: 'fake-jwt-token-' + user.role,
    });
  }),

  // ========== DASHBOARD METRICS (DINÂMICO) ==========
  http.get('/api/dashboard/metrics', ({ request }) => {
    const url = new URL(request.url);
    const startDateParam = url.searchParams.get('startDate');
    const endDateParam = url.searchParams.get('endDate');
    const store = url.searchParams.get('store');
    const team = url.searchParams.get('team');

    // Função para filtrar leads pelo período
    const filterLeadsByDate = (leads: typeof mockLeads, start?: string, end?: string) => {
      const startDate = start ? new Date(start) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = end ? new Date(end) : new Date();
      return leads.filter(lead => {
        const leadDate = new Date(lead.createdAt);
        return leadDate >= startDate && leadDate <= endDate;
      });
    };

    const filteredLeads = filterLeadsByDate(mockLeads, startDateParam || undefined, endDateParam || undefined);

    const totalLeads = filteredLeads.length;
    const convertedLeads = filteredLeads.filter(l => l.status === 'ganho').length;
    const conversionRate = totalLeads ? (convertedLeads / totalLeads) * 100 : 0;
    const totalRevenue = convertedLeads * 12500;
    const avgDealValue = convertedLeads ? totalRevenue / convertedLeads : 0;

    // Leads por status
    const statusCount: Record<string, number> = {};
    filteredLeads.forEach(l => { statusCount[l.status] = (statusCount[l.status] || 0) + 1; });
    const byStatus = Object.entries(statusCount).map(([status, count]) => ({ status, count }));

    // Leads por origem
    const originCount: Record<string, number> = {};
    filteredLeads.forEach(l => { originCount[l.origin] = (originCount[l.origin] || 0) + 1; });
    const bySource = Object.entries(originCount).map(([source, count]) => ({ source, count }));

    // Leads por importância
    const importanceCount: Record<string, number> = {};
    filteredLeads.forEach(l => { importanceCount[l.importance] = (importanceCount[l.importance] || 0) + 1; });
    const byImportance = Object.entries(importanceCount).map(([importance, count]) => ({ importance, count }));

    // Leads por loja
    const storeCount: Record<string, number> = {};
    filteredLeads.forEach(l => { if (l.store) storeCount[l.store] = (storeCount[l.store] || 0) + 1; });
    const byStore = Object.entries(storeCount).map(([store, count]) => ({ store, count }));

    // Convertidos vs não convertidos
    const convertedVsNonConverted = [
      { name: 'Convertidos', value: convertedLeads },
      { name: 'Não convertidos', value: totalLeads - convertedLeads },
    ];

    // Leads por equipe (baseado no teamId)
    const teamCount: Record<string, number> = {};
    filteredLeads.forEach(l => {
      if (l.teamId) {
        const teamObj = mockTeams.find(t => t.id === l.teamId);
        const teamName = teamObj ? teamObj.name : 'Desconhecida';
        teamCount[teamName] = (teamCount[teamName] || 0) + 1;
      } else {
        teamCount['Sem equipe'] = (teamCount['Sem equipe'] || 0) + 1;
      }
    });
    const byTeam = Object.entries(teamCount).map(([team, count]) => ({ team, count }));

    // Funil (agrupado por status)
    const funnel = [
      { stage: 'Novo', count: filteredLeads.filter(l => l.status === 'novo').length },
      { stage: 'Contatado', count: filteredLeads.filter(l => l.status === 'contatado').length },
      { stage: 'Qualificado', count: filteredLeads.filter(l => l.status === 'qualificado').length },
      { stage: 'Ganho', count: filteredLeads.filter(l => l.status === 'ganho').length },
    ];

    // Evolução (simplificada – pode ser melhorada)
    const evolution = [
      { date: '01/03', leads: 5, conversions: 1 },
      { date: '02/03', leads: 7, conversions: 2 },
      { date: '03/03', leads: 4, conversions: 0 },
      { date: '04/03', leads: 8, conversions: 3 },
      { date: '05/03', leads: 6, conversions: 2 },
      { date: '06/03', leads: 9, conversions: 1 },
      { date: '07/03', leads: 5, conversions: 2 },
    ];

    // Performance (fixo por enquanto)
    const performance = [
      { agent: 'João', leads: 30, conversions: 8 },
      { agent: 'Maria', leads: 25, conversions: 7 },
      { agent: 'Pedro', leads: 18, conversions: 4 },
      { agent: 'Ana', leads: 22, conversions: 6 },
    ];

    const lossReasons = [
      { reason: 'Preço', count: 8 },
      { reason: 'Concorrência', count: 5 },
      { reason: 'Prazo', count: 3 },
      { reason: 'Suporte', count: 2 },
      { reason: 'Outros', count: 2 },
    ];

    const metrics = {
      kpis: {
        totalLeads,
        convertedLeads,
        conversionRate,
        avgDealValue,
        totalRevenue,
      },
      funnel,
      bySource,
      byStatus,
      byImportance,
      byStore: byStore.length ? byStore : [{ store: 'loja1', count: 0 }],
      convertedVsNonConverted,
      byTeam: byTeam.length ? byTeam : [{ team: 'Sem equipe', count: 0 }],
      avgTimeToFirstContact: '1.8 dias',
      evolution,
      performance,
      lossReasons,
    };

    // Aplicar filtros adicionais de loja e equipe (simplificado)
    if (store && store !== 'all') {
      metrics.kpis.totalLeads = Math.floor(metrics.kpis.totalLeads * 0.3);
    }
    if (team && team !== 'all') {
      metrics.kpis.totalLeads = Math.floor(metrics.kpis.totalLeads * 0.5);
    }

    return HttpResponse.json(metrics);
  }),

  // ========== LEADS ==========
  http.get('/api/leads', ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const search = url.searchParams.get('search')?.toLowerCase() || '';
    const status = url.searchParams.get('status');
    const importance = url.searchParams.get('importance');

    let filtered = [...mockLeads];

    if (search) {
      filtered = filtered.filter(lead => 
        lead.name.toLowerCase().includes(search) || 
        lead.email.toLowerCase().includes(search)
      );
    }

    if (status) {
      filtered = filtered.filter(lead => lead.status === status);
    }

    if (importance) {
      filtered = filtered.filter(lead => lead.importance === importance);
    }

    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return HttpResponse.json({
      data: paginated,
      total: filtered.length,
      page,
      limit,
      totalPages: Math.ceil(filtered.length / limit),
    });
  }),

  http.get('/api/leads/:id', ({ params }) => {
    const lead = mockLeads.find(l => l.id === params.id);
    if (!lead) {
      return HttpResponse.json({ message: 'Lead not found' }, { status: 404 });
    }
    return HttpResponse.json(lead);
  }),

  // ========== NEGOTIATIONS ==========
  http.get('/api/leads/:id/negotiations', ({ params }) => {
    const negotiations = mockNegotiations.filter(n => n.leadId === params.id);
    return HttpResponse.json(negotiations);
  }),

  http.post('/api/leads/:id/negotiations', async ({ params, request }) => {
    const body = await request.json() as { content: string; type: string };
    
    const existingActive = mockNegotiations.find(
      n => n.leadId === params.id && n.status === 'ativa'
    );

    if (existingActive) {
      return HttpResponse.json(
        { message: 'Lead já possui uma negociação ativa. Encerre a atual antes de criar uma nova.' },
        { status: 400 }
      );
    }

    const newNegotiation: MockNegotiation = {
      id: Date.now().toString(),
      leadId: params.id as string,
      userId: '1',
      content: body.content,
      type: body.type as 'comentário' | 'proposta' | 'contato',
      status: 'ativa',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    mockNegotiations.push(newNegotiation);
    
    return HttpResponse.json(newNegotiation, { status: 201 });
  }),

  http.put('/api/negotiations/:id/close', async ({ params, request }) => {
    const body = await request.json() as { reason: string };
    
    const negotiationIndex = mockNegotiations.findIndex(n => n.id === params.id);
    
    if (negotiationIndex === -1) {
      return HttpResponse.json({ message: 'Negociação não encontrada' }, { status: 404 });
    }

    const updatedNegotiation: MockNegotiation = {
      ...mockNegotiations[negotiationIndex],
      status: 'encerrada',
      updatedAt: new Date().toISOString(),
      closedAt: new Date().toISOString(),
      closedReason: body.reason,
    };

    mockNegotiations[negotiationIndex] = updatedNegotiation;

    return HttpResponse.json(updatedNegotiation);
  }),

  // ========== USERS CRUD ==========
  http.get('/api/users', ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const search = url.searchParams.get('search')?.toLowerCase() || '';
    const role = url.searchParams.get('role');
    const teamId = url.searchParams.get('teamId');

    let filtered = [...mockUsers];

    if (search) {
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(search) || 
        user.email.toLowerCase().includes(search)
      );
    }

    if (role) {
      filtered = filtered.filter(user => user.role === role);
    }

    if (teamId) {
      filtered = filtered.filter(user => user.teamId === teamId);
    }

    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return HttpResponse.json({
      data: paginated,
      total: filtered.length,
      page,
      limit,
      totalPages: Math.ceil(filtered.length / limit),
    });
  }),

  http.get('/api/users/:id', ({ params }) => {
    const user = mockUsers.find(u => u.id === params.id);
    if (!user) {
      return HttpResponse.json({ message: 'User not found' }, { status: 404 });
    }
    return HttpResponse.json(user);
  }),

  http.post('/api/users', async ({ request }) => {
    const body = await request.json() as any;
    
    const newUser: User = {
      id: (mockUsers.length + 1).toString(),
      name: body.name,
      email: body.email,
      role: body.role,
      teamId: body.teamId || undefined,
      active: body.active !== undefined ? body.active : true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    mockUsers.push(newUser);
    return HttpResponse.json(newUser, { status: 201 });
  }),

  http.put('/api/users/:id', async ({ params, request }) => {
    const body = await request.json() as any;
    const index = mockUsers.findIndex(u => u.id === params.id);
    
    if (index === -1) {
      return HttpResponse.json({ message: 'User not found' }, { status: 404 });
    }

    mockUsers[index] = {
      ...mockUsers[index],
      name: body.name ?? mockUsers[index].name,
      email: body.email ?? mockUsers[index].email,
      role: body.role ?? mockUsers[index].role,
      teamId: body.teamId !== undefined ? body.teamId : mockUsers[index].teamId,
      active: body.active !== undefined ? body.active : mockUsers[index].active,
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json(mockUsers[index]);
  }),

  http.delete('/api/users/:id', ({ params }) => {
    const index = mockUsers.findIndex(u => u.id === params.id);
    
    if (index === -1) {
      return HttpResponse.json({ message: 'User not found' }, { status: 404 });
    }

    if (params.id === '6') {
      return HttpResponse.json({ message: 'Cannot delete admin user' }, { status: 400 });
    }

    mockUsers.splice(index, 1);
    return HttpResponse.json({ success: true });
  }),

  // ========== TEAMS CRUD ==========
  http.get('/api/teams', ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const search = url.searchParams.get('search')?.toLowerCase() || '';

    let filtered = [...mockTeams];

    if (search) {
      filtered = filtered.filter(team => 
        team.name.toLowerCase().includes(search) || 
        (team.description && team.description.toLowerCase().includes(search))
      );
    }

    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return HttpResponse.json({
      data: paginated.map(team => ({
        ...team,
        memberCount: team.members.length
      })),
      total: filtered.length,
      page,
      limit,
      totalPages: Math.ceil(filtered.length / limit),
    });
  }),

  http.get('/api/teams/:id', ({ params }) => {
    const team = mockTeams.find(t => t.id === params.id);
    if (!team) {
      return HttpResponse.json({ message: 'Team not found' }, { status: 404 });
    }
    return HttpResponse.json({
      ...team,
      memberCount: team.members.length
    });
  }),

  http.get('/api/teams/:id/metrics', ({ params }) => {
    const team = mockTeams.find(t => t.id === params.id);
    if (!team) {
      return HttpResponse.json({ message: 'Team not found' }, { status: 404 });
    }

    const members = mockUsers.filter(u => team.members.includes(u.id));
    
    const totalLeads = members.reduce((acc, m) => acc + Math.floor(Math.random() * 50) + 10, 0);
    const convertedLeads = Math.floor(totalLeads * 0.3);
    
    const topPerformers = members.map(m => ({
      userId: m.id,
      name: m.name,
      leads: Math.floor(Math.random() * 30) + 5,
      conversions: Math.floor(Math.random() * 10) + 1,
    })).sort((a, b) => b.leads - a.leads).slice(0, 3);

    return HttpResponse.json({
      teamId: team.id,
      teamName: team.name,
      totalLeads,
      convertedLeads,
      conversionRate: (convertedLeads / totalLeads) * 100,
      totalRevenue: convertedLeads * 12500,
      topPerformers,
    });
  }),

  http.post('/api/teams', async ({ request }) => {
    const body = await request.json() as any;
    
    const manager = mockUsers.find(u => u.id === body.managerId);
    
    const newTeam: Team = {
      id: (mockTeams.length + 1).toString(),
      name: body.name,
      description: body.description,
      managerId: body.managerId,
      managerName: manager?.name,
      members: [],
      memberCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    mockTeams.push(newTeam);
    return HttpResponse.json(newTeam, { status: 201 });
  }),

  http.put('/api/teams/:id', async ({ params, request }) => {
    const body = await request.json() as any;
    const index = mockTeams.findIndex(t => t.id === params.id);
    
    if (index === -1) {
      return HttpResponse.json({ message: 'Team not found' }, { status: 404 });
    }

    const manager = mockUsers.find(u => u.id === body.managerId);
    
    mockTeams[index] = {
      ...mockTeams[index],
      name: body.name ?? mockTeams[index].name,
      description: body.description !== undefined ? body.description : mockTeams[index].description,
      managerId: body.managerId ?? mockTeams[index].managerId,
      managerName: manager?.name,
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json(mockTeams[index]);
  }),

  http.delete('/api/teams/:id', ({ params }) => {
    const index = mockTeams.findIndex(t => t.id === params.id);
    
    if (index === -1) {
      return HttpResponse.json({ message: 'Team not found' }, { status: 404 });
    }

    mockUsers.forEach(user => {
      if (user.teamId === params.id) {
        user.teamId = undefined;
      }
    });

    mockTeams.splice(index, 1);
    return HttpResponse.json({ success: true });
  }),

  http.post('/api/teams/:id/members', async ({ params, request }) => {
    const body = await request.json() as { userId: string };
    const teamIndex = mockTeams.findIndex(t => t.id === params.id);
    
    if (teamIndex === -1) {
      return HttpResponse.json({ message: 'Team not found' }, { status: 404 });
    }

    const userIndex = mockUsers.findIndex(u => u.id === body.userId);
    if (userIndex === -1) {
      return HttpResponse.json({ message: 'User not found' }, { status: 404 });
    }

    if (!mockTeams[teamIndex].members.includes(body.userId)) {
      mockTeams[teamIndex].members.push(body.userId);
      mockUsers[userIndex].teamId = params.id as string;
    }

    return HttpResponse.json({ success: true });
  }),

  http.delete('/api/teams/:id/members/:userId', ({ params }) => {
    const teamIndex = mockTeams.findIndex(t => t.id === params.id);
    const userIndex = mockUsers.findIndex(u => u.id === params.userId);
    
    if (teamIndex === -1) {
      return HttpResponse.json({ message: 'Team not found' }, { status: 404 });
    }

    mockTeams[teamIndex].members = mockTeams[teamIndex].members.filter((memberId: string) => memberId !== params.userId);
    
    if (userIndex !== -1) {
      mockUsers[userIndex].teamId = undefined;
    }

    return HttpResponse.json({ success: true });
  }),

  // ========== LOGS ==========
  http.get('/api/logs', ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const search = url.searchParams.get('search')?.toLowerCase() || '';
    const userId = url.searchParams.get('userId');
    const action = url.searchParams.get('action');
    const entityType = url.searchParams.get('entityType');
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    let filtered = [...mockLogs];

    if (search) {
      filtered = filtered.filter(log => 
        log.userName.toLowerCase().includes(search) || 
        log.userEmail.toLowerCase().includes(search) ||
        log.details.toLowerCase().includes(search) ||
        log.entityName?.toLowerCase().includes(search)
      );
    }

    if (userId) {
      filtered = filtered.filter(log => log.userId === userId);
    }

    if (action) {
      filtered = filtered.filter(log => log.action === action);
    }

    if (entityType) {
      filtered = filtered.filter(log => log.entityType === entityType);
    }

    if (startDate) {
      filtered = filtered.filter(log => new Date(log.createdAt) >= new Date(startDate));
    }

    if (endDate) {
      filtered = filtered.filter(log => new Date(log.createdAt) <= new Date(endDate));
    }

    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return HttpResponse.json({
      data: paginated,
      total: filtered.length,
      page,
      limit,
      totalPages: Math.ceil(filtered.length / limit),
    });
  }),

  http.get('/api/logs/export', ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get('search')?.toLowerCase() || '';
    const userId = url.searchParams.get('userId');
    const action = url.searchParams.get('action');
    const entityType = url.searchParams.get('entityType');
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    let filtered = [...mockLogs];

    if (search) {
      filtered = filtered.filter(log => 
        log.userName.toLowerCase().includes(search) || 
        log.userEmail.toLowerCase().includes(search) ||
        log.details.toLowerCase().includes(search)
      );
    }

    if (userId) {
      filtered = filtered.filter(log => log.userId === userId);
    }

    if (action) {
      filtered = filtered.filter(log => log.action === action);
    }

    if (entityType) {
      filtered = filtered.filter(log => log.entityType === entityType);
    }

    if (startDate) {
      filtered = filtered.filter(log => new Date(log.createdAt) >= new Date(startDate));
    }

    if (endDate) {
      filtered = filtered.filter(log => new Date(log.createdAt) <= new Date(endDate));
    }

    const csvHeaders = ['ID', 'Usuário', 'Email', 'Ação', 'Tipo', 'Entidade', 'Detalhes', 'IP', 'Data'];
    const csvRows = filtered.map(log => [
      log.id,
      log.userName,
      log.userEmail,
      log.action,
      log.entityType,
      log.entityName || '-',
      log.details,
      log.ipAddress,
      new Date(log.createdAt).toLocaleString('pt-BR'),
    ]);

    const csvContent = [csvHeaders, ...csvRows].map(row => row.join(',')).join('\n');
    
    return HttpResponse.text(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="logs_${new Date().toISOString()}.csv"`,
      },
    });
  }),
];

export const worker = setupWorker(...handlers);