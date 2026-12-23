import * as service from '../services/ticket.service.js';
import * as statusService from '../services/ticketStatus.service.js';

const sendList = async (res, query, owner) => {
  const { tickets, meta } = await service.listTickets(query, owner);
  res.json({ success: true, message: 'Tickets', data: { tickets }, meta });
};

export const getAllTickets = (req, res) => sendList(res, req.data);
export const getMyTickets = (req, res) => sendList(res, req.data, { createdBy: req.user._id });
export const getAssignedTickets = (req, res) => sendList(res, req.data, { assignedTo: req.user._id });

export async function createTicket(req, res) {
  const ticket = await service.createTicket(req.data, req.user);
  res.status(201).json({ success: true, message: 'Ticket created', data: { ticket } });
}

export async function getTicket(req, res) {
  const ticket = await service.getTicket(req.data.id, req.user);
  res.json({ success: true, message: 'Ticket', data: { ticket } });
}

export async function updateTicket(req, res) {
  const { id, ...changes } = req.data;
  const ticket = await service.updateTicket(id, changes, req.user);
  res.json({ success: true, message: 'Ticket updated', data: { ticket } });
}

const sendTicket = (res, message, ticket) => res.json({ success: true, message, data: { ticket } });

export async function assignTicket(req, res) {
  const ticket = await statusService.assignTicket(req.data.id, req.data.employeeId, req.user);
  sendTicket(res, 'Ticket assigned', ticket);
}

export async function changePriority(req, res) {
  const ticket = await statusService.changePriority(req.data.id, req.data.priority, req.user);
  sendTicket(res, 'Priority updated', ticket);
}

export async function changeStatus(req, res) {
  const ticket = await statusService.changeStatus(req.data.id, req.data, req.user);
  sendTicket(res, 'Status updated', ticket);
}

export async function reopenTicket(req, res) {
  const ticket = await statusService.reopenTicket(req.data.id, req.data.reason, req.user);
  sendTicket(res, 'Ticket reopened', ticket);
}