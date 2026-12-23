import { registerCustomer, loginUser, signToken } from '../services/auth.service.js';

const cookieOptions = () => ({
  httpOnly: true, // page scripts can't read the token
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'lax', // not sent on cross-site POST/PATCH/DELETE (CSRF protection)
});

const sendWithToken = (res, status, message, user) => {
  res.cookie('token', signToken(user), { ...cookieOptions(), maxAge: 24 * 60 * 60 * 1000 });
  res.status(status).json({ success: true, message, data: { user } });
};

export async function register(req, res) {
  const user = await registerCustomer(req.data);
  sendWithToken(res, 201, 'Registration successful', user);
}

export async function login(req, res) {
  const user = await loginUser(req.data);
  sendWithToken(res, 200, 'Login successful', user);
}

export function logout(req, res) {
  res.clearCookie('token', cookieOptions());
  res.json({ success: true, message: 'Logged out' });
}

export function getMe(req, res) {
  res.json({ success: true, message: 'Current user', data: { user: req.user } });
}

export async function updateMe(req, res) {
  req.user.set(req.data); // req.data holds only name and phone
  await req.user.save();
  res.json({ success: true, message: 'Profile saved', data: { user: req.user } });
}